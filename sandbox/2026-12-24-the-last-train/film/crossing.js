// The level crossing with its people: A1 (the first picture), B1 (out along the line), E1 (the barrier, and a mitten), E3 (the last picture).
// The places are set/crossing.js; the cast acts in here. t is the film's second; people are drawn on twos, the camera on ones.
//
// EXPOSURE · A1, 0–4.5   nothing is wrong yet
//   0.00  the push is already on; smoke, snow, the lamp in the window, the red light of the signal
//   2.50  somebody comes between the lamp and the curtain, from the right     2.6–3.2 her shadow crosses, two steps
//   3.25  it sinks (she sits down) and is out of the window by 3.5; the patch on the snow dips with her and comes back
// DEPTH · wood · powder · hut (glass, HER SHADOW, glow), barrier, signal · driven snow · dark front
//
// EXPOSURE · B1, 12–15.75   «where is it?»    a foot lands at 12, 12.75, 13.5, 14.25, 15 (and on the cut)
//   12.00  near foot down, bent into the wind, the lamp ahead of her, coat and kerchief behind
//   12.75  far foot                    13.30  the gust: coat, tail and lamp go first; 13.4 the flame shrinks
//   13.50  near foot, and she stays on it: head down, eyes shut, the lamp drawn in, the near mitten open under it (0.3 s: half a step that does not come)
//   13.83  the flame comes back; eyes open on it, then ahead; 13.9 the mitten goes back to her chest, the lamp swings past and settles
//   14.25  far foot, quicker           15.00 near foot        14.87–15.2 a trunk close to us goes by       15.75 the cut finds a foot landing
// DEPTH · wood · bank with its poles · the line · HER SHADOW, prints, SHE, snow over her soles · powder · near drift · snow · one black trunk
//
// EXPOSURE · E1, 57.75–63   she shuts the crossing and thinks that was all
//   57.75–60 the last breath of the storm: rags of powder low along the snow, each thinner than the one before
//   57.75  back to the lamp, looking after them (five and two shadows, each on their own step). Nothing but breath   «there they go»
//   58.25–58.60 a long breath out: the shoulders go down, the head follows; a slow blink at 58.5
//   58.75  the eyes, then the head (58.83), then the feet: she turns to the post; 59.17 the mitten closes on the crank
//   59.25–60.75 three turns, her weight goes round with it; the pole comes down                          «that's that»
//   60.75  it lands and trembles; she stops with it. The head sinks; 61.25 the mitten slides off the crank and hangs
//   59.75  the last of them has gone behind the forked tree, and a light grows there; 60.0 the girl looks out from behind it, 60.17 she is running
//          (on ones); 61.29 the lantern goes down with her, 61.42 it stands in the snow and stays there to the cut: she needs both mittens
//   61.50  she is there, coming up, out of breath, one mitten still over the ring; 61.58 both her mittens have the keeper's
//   61.67  the keeper's eyes, 61.75 her head, 61.83 all of her: she has turned to the girl, one drawing each, no in-betweens    «you?»
//   61.92  the free hand takes the cap by its peak; 62.00 she dips to it; 62.08 it is off, its snow falls, the kerchief is seen
//   62.17  the cap between the two heads; 62.25 over the topknot; 62.33 on, down over the brows (eyes shut); 62.42 it is settled
//   62.50  the hand leaves it; 62.58 the girl's mitten at the peak, 62.67 pushed up; 62.75–63 they look at each other and nothing else moves
// DEPTH · wood · last lights · ground, forked tree, hut · THE GIRL while she is far · post, pole, crank · falling snow · KEEPER · GIRL (her
//   mittens over the keeper's) · snow over their soles · the lamp on the post · near dark · snow
// Camera: one push, slow until 60.4, closer on the two of them by 62.6, never still.
//
// E3, 69–75   nobody. The lamp is where she left it, on the post. Title 70.5, signature 72, snow falls off a bough at 71.8;
//   the train is empty and cold: the ember of its lamp goes out by 71.4. What is warm is over the second hill, and the lamp on the post.
//   The camera comes to rest at 74.2: after that only the snow and the lamp's breath.
(function (root) {
    const P = PaintedLight, F = Figure, X = Crossing, { lerp, clamp, lp } = F.u, TAU = Math.PI * 2, tw = Film.twos, seg = Ease.seg, D = 1 / 12;
    const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out = (x) => 1 - (1 - clamp(x)) ** 2.4, into = (x) => clamp(x) ** 2, lin = (x) => clamp(x);
    // a value over time: [[second, value, ease of the way into it] …]
    const track = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0] - 1e-6) return F.blend(K[i - 1][1], K[i][1], (K[i][2] ?? sm)((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
    const blinks = (t, at) => at.reduce((b, a) => Math.max(b, [0.6, 1, 0.4][Math.round((t - a) * 12)] ?? 0), 0);
    // somebody on a sheet of their own, painted once a drawing; its resolution does not follow the camera
    const sheets = {};
    function cel(env, id, key, k, b, paint) {
        const S = sheets[id] ??= { c: document.createElement('canvas') }, full = key + '|' + k.toFixed(4) + '|' + b.join();
        if (S.key !== full) { S.c.width = Math.ceil(b[2] * k); S.c.height = Math.ceil(b[3] * k); const c = S.c.getContext('2d'); c.scale(k, k); c.translate(-b[0], -b[1]); S.out = paint(c); S.key = full; }
        return { out: S.out, draw(g, x, y, s, dir = 1) { g.save(); g.translate(x, y); g.scale(s * dir, s); g.drawImage(S.c, b[0], b[1], S.c.width / k, S.c.height / k); g.restore(); } };
    }
    const lit = (dir, to, w, cool) => { const L = F.light({ to, w, cool }); return dir < 0 ? F.flip(L) : L; };       // the light as it is on the screen
    const lampOn = (a, k) => (c) => { c.save(); c.rotate(a); Lamp.draw(c, k); c.restore(); };
    // her shadow on the snow, thrown away from the light
    function shade(g, x, y, w, dx, dy, a) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.filter = `blur(${(w * 0.07 * Math.abs(g.getTransform().a)).toFixed(2)}px)`; g.fillStyle = '#1f4a78'; g.fill(P.shape([[x - w * 0.5, y - w * 0.05, 1], [x + w * 0.5, y - w * 0.05, 1], [x + w * 0.4 + dx, y + dy + w * 0.08], [x + dx, y + dy + w * 0.16], [x - w * 0.4 + dx, y + dy + w * 0.08]])); g.restore(); }
    // Snow over the soles. The ground is kept as it was painted (with its light and its shadows) before anybody stood on it, and what a
    // boot has sunk into is that same ground again, laid over its bottom with a soft, ragged edge: nothing that can be told from the snow.
    //   const G = ground(id, g, x, y, w, h)   before the figure     sink(g, G, [[x, y, w, up 0..1, seed] …])   after it: y the sole
    const kept = {};
    function ground(id, g, x, y, w, h) {
        const m = g.getTransform(), X = Math.floor(m.a * x + m.e), Y = Math.floor(m.d * y + m.f), W = Math.ceil(m.a * w), Hh = Math.ceil(m.d * h), K = kept[id] ??= { c: document.createElement('canvas'), m: document.createElement('canvas') };
        for (const c of [K.c, K.m]) if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; }
        const q = K.c.getContext('2d'); q.clearRect(0, 0, W, Hh); q.drawImage(g.canvas, X, Y, W, Hh, 0, 0, W, Hh); return { ...K, X, Y, W, H: Hh, t: m };
    }
    function sink(g, G, feet) {
        const q = G.m.getContext('2d'), k = G.t.a; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, G.W, G.H); q.setTransform(G.t.a, 0, 0, G.t.d, G.t.e - G.X, G.t.f - G.Y);
        q.fillStyle = '#fff'; q.filter = `blur(${(1.5 * k).toFixed(2)}px)`;
        for (const [x, y, w, up, seed] of feet) { const r = Motion.rng('sink' + seed), n = 9, d = (w * 0.2) * (1 - 0.6 * (up ?? 0)), T = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; T.push([x + u * w, y + d * 0.9 - d * (1 - u ** 4) * (0.8 + 0.5 * r()) - d * 0.5 * Math.max(0, u)]); } q.beginPath(); P.trace(q, [...T, [x + w * 1.1, y + w * 0.3], [x, y + w * 0.44], [x - w * 1.1, y + w * 0.3]]); q.fill(); }
        q.filter = 'none'; for (const [x, y, w, , seed] of feet) { const r = Motion.rng('crumb' + seed); for (let i = 0; i < 26; i++) { const u = r() * 2 - 1, e = 0.4 + 0.9 * r(); q.beginPath(); q.arc(x + u * w * 0.95, y - w * (0.04 + 0.2 * r()) + 1, e, 0, TAU); q.fill(); } }
        q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(G.c, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(G.m, G.X, G.Y); g.restore();
    }
    // a breath in the cold; u 0 … 1 of its life
    function breath(g, x, y, u, dx, r, a = 0.34, wind = 0) { if (u <= 0 || u >= 1) return; const R = r * (0.35 + 0.9 * u ** 0.6); for (const [ox, oy, q, b] of [[0, 0, 1, 1], [0.6, -0.3, 0.7, 0.7], [-0.5, 0.25, 0.6, 0.6]]) P.glow(g, x + dx * u ** 0.6 + (ox * R) + wind * u * u, y - 0.5 * r * u * u + oy * R, R * q * 1.5, '#d8edf6', a * b * Math.min(1, u * 7) * (1 - u) ** 1.3, 0.85); }

    // --- A1 -----------------------------------------------------------------------------------------
    const GLASS = [[-47, -111, 1], [-43, -117], [13, -119, 1], [16, -57, 1], [-43, -53, 1]];
    function passing(g, t, env) {       // in the hut's own units
        const t2 = tw(t); if (t2 < 2.4 || t2 > 3.7) return;
        const u = (t2 - 2.42) / 1.1, x = lerp(34, -66, u), sit = into(seg(t2, 3.2, 3.62)), y = -13 + 30 * sit, s = 0.086;
        const c = cel(env, 'a1shadow', 'a1' + t2.toFixed(3), env.k * 1.2 * s * 2, [-560, -1340, 1120, 1420], (q) => {
            const w = Keeper.act.stroll(0.1 + (t2 - 2.42) * 1.15), p = { ...w, t: t2, neck: [w.neck[0] + 30 + 70 * sit, w.neck[1]], near: { ...w.near, at: [w.neck[0] - 60, -560] }, far: { at: [250, -640], s: 1, kind: 'hang', rot: 0.1 }, head: { ...w.head, cap: false, rot: 0.04 + 0.1 * sit, tail: -0.95 }, L: F.light({ to: [1, 0], w: 0.4 }) };
            Keeper.pose(q, p, 'flat'); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.9; q.fillStyle = '#7a3a1c'; q.fillRect(-560, -1340, 1120, 1420);
        });
        g.save(); g.clip(P.shape(GLASS)); g.globalCompositeOperation = 'multiply'; g.filter = `blur(${(1.1 * Math.abs(g.getTransform().a)).toFixed(2)}px)`; g.globalAlpha = 0.88; c.draw(g, x, y, s, -1); g.restore();
    }
    Shots.A1 = (g, t, env) => { const t2 = tw(t), mid = Math.exp(-(((t2 - 2.86) / 0.27) ** 2)); X.A1(g, t, env, { window: (c) => passing(c, t, env), dim: 1 - 0.34 * mid }); };

    // --- B1 -----------------------------------------------------------------------------------------
    const B = X.places.B1, BS = B.h / 1190, STRIDE = 165, TURN = 2 * STRIDE / 0.6 * BS;        // what the ground goes by in one turn (two steps)
    const gust = (t) => (t < 13.6 ? sm(seg(t, 13.28, 13.46)) : 1 - sm(seg(t, 13.76, 14.12)));
    const flame = (t) => { const w = 1 + 0.07 * Math.sin(t * 21) + 0.05 * Math.sin(t * 34 + 1); return w * track(t, [[13.32, 1], [13.46, 0.4], [13.58, 0.24], [13.72, 0.3], [13.9, 1.12, out], [14.1, 1]]); };
    // the turns of her walk: a beat each half; at 13.5 she comes down on the near foot and stays on it
    function steps(t) {
        const q = (t - 12) / 0.75, i = Math.floor(q + 1e-6), f = q - i;
        const e = i === 2 ? (f < 0.42 ? 0.06 * sm(f / 0.42) : ((u) => 0.06 + 0.94 * (0.55 * sm(u) + 0.45 * u))((f - 0.42) / 0.58)) : f - 0.3 * Math.sin(TAU * f) / TAU;
        return (i + e) / 2;
    }
    const alongLine = (ph) => B.x() + TURN * ph;
    function b1Pose(t) {
        const ph = steps(t), G = gust(t), G1 = gust(t - D), G2 = gust(t - 2 * D), k = flame(t), after = t > 13.9 ? Math.exp(-(t - 13.9) * 2.6) * Math.sin((t - 13.9) * 10) : 0;
        const swing = 0.2 + 0.06 * Math.sin(TAU * ph * 2 + 0.6) + 0.52 * G1 - 0.3 * after, w = Keeper.act.walk(ph, { stride: STRIDE, lamp: lampOn(swing, k) }), n = w.neck;
        const walk = { ...w, t, skirt: { ...w.skirt, back: w.skirt.back - 0.06 * Math.sin(t * 7) }, head: { ...w.head, look: track(t, [[13.84, [4.4, 1]], [13.92, [3.4, 7]], [14.08, [3.4, 7]], [14.17, [5, -1]], [15, [4.4, 1]]]), blink: blinks(t, [12.42, 14.67]), tail: 0.24 + 0.13 * Math.sin(t * 9.4) + 0.05 * Math.sin(t * 15), brow: 3 } };
        const brace = { ...walk, waist: [w.waist[0] - 14, w.waist[1] + 26], neck: [n[0] + 30, n[1] + 52], bulge: -36,
            near: { at: [n[0] + 226, n[1] + 410], s: 1, kind: 'flat', rot: -0.5, abs: 1 }, far: { ...w.far, at: [n[0] + 250, n[1] + 216] }, head: { ...walk.head, rot: 0.36, look: [1.4, 2.4], blink: 1, brow: 6 } };
        const p = F.blend(walk, brace, G); p.far.hold = w.far.hold;
        p.skirt = { ...p.skirt, back: p.skirt.back - 0.26 * G1 + 0.1 * after, front: p.skirt.front - 0.16 * G1, wind: 1.1 + 0.9 * G2, len: 498 }; p.head.tail = walk.head.tail + 0.42 * G1 - 0.2 * after;
        p.L = lit(1, [1, 0.12], 0.32 + 0.78 * Math.min(1, k), 0.9);
        return { p, ph, swing, k };
    }
    const B1BOX = [-760, -1330, 1500, 1390];
    Shots.B1 = (g, t, env) => {
        const t2 = tw(t), S = b1Pose(t2), c = cel(env, 'b1', t2.toFixed(3), env.k * BS, B1BOX, (q) => Keeper.pose(q, S.p)), x = alongLine(S.ph), cam = B.cam(t), G = gust(t);
        const lamp = [c.out.far[0] - Math.sin(S.swing) * 122, c.out.far[1] + Math.cos(S.swing) * 122], L = [x + lamp[0] * BS, B.y + lamp[1] * BS], k = S.k;
        const feet = []; for (let i = Math.floor(S.ph * 2 + 1e-6); i > S.ph * 2 - 9; i--) { const near = ((i % 2) + 2) % 2 === 0; feet.push({ i, near, x: alongLine(i / 2) + (STRIDE + (near ? -14 : 14) + 16) * BS, y: B.y + (near ? 4 : -3), age: S.ph - i / 2 }); }
        X.B1(g, t, env, { lamp: [L[0] - cam, L[1]], k: Math.min(1.1, k), avoid: [[x - cam + 60, 330, 70, 74]], people: (q) => {
            for (const f of feet) if (f.age > 0.52) { q.save(); q.globalAlpha = clamp((f.age - 0.52) / 0.1) * clamp(1.2 - (x - f.x) / 760); q.translate(f.x, f.y); q.scale(0.92, 0.92); X.print(q, ((f.i % 4) + 4) % 4); q.restore(); }
            shade(q, x - 14, B.y + 2, 190, -190, 10, 0.5 * Math.min(1, k)); shade(q, x + 4, B.y + 2, 150, -26, 4, 0.5);
            const S1 = ground('b1', q, x - 190, B.y - 40, 420, 76); c.draw(q, x, B.y, BS);
            sink(q, S1, feet.filter((f) => f.age < 0.62).map((f) => [f.x + 2, f.y, 32, clamp((f.age - 0.5) / 0.12), f.i]));          // it stays where it is while the boot comes up out of it
            for (const f of feet) { const age = t2 - 12 - f.i * 0.75; if (age < 0.02 || age > 0.42 || f.i < 0) continue; const r = Motion.rng('b1kick' + f.i); for (let j = 0; j < 44; j++) { const s = 0.45 + 2 * r() ** 4, vx = -20 - 230 * r(), vy = -(20 + 150 * r() ** 1.5), X0 = f.x + (r() - 0.35) * 46 + vx * age - 160 * age * age, Y0 = f.y + 5 - 5 * r() + vy * age + 420 * age * age; if (Y0 > f.y + 6) continue; q.save(); q.globalAlpha = (s > 1 ? 1 : 0.75) * clamp(1.3 - age * 3); P.dot(q, X0, Y0, s, s * 0.8, 0, P.mix('#9ad0e6', '#ffd29a', clamp(k) * 0.8)); q.restore(); } }
            P.glow(q, L[0], L[1], 118, '#ff9a42', 0.42 * k); P.glow(q, L[0], L[1], 40, '#ffe2a8', 0.5 * k);
        } });
        if (G > 0.01 || (t > 13.1 && t < 14.1)) { X.driven(g, t, 150, { seed: 'b1gust', a: 0.85 * G, avoid: [[x - cam + 60, 330, 60, 60]] }); X.powder(g, t, [[1500, 660, 1500, 2.2, 0.9, 1 - (13.12 / 0.9) % 1, 0.75], [1650, 420, 1700, 2.4, 0.86, 1 - (13.2 / 0.86) % 1, 0.55]].filter(([, , , , T, ph]) => { const q = t / T + ph, a = (13.12 / T + ph); return Math.floor(q) === Math.floor(a + 0.02); })); }
    };

    // --- E1 -----------------------------------------------------------------------------------------
    const E = X.places.E1, ES = 0.47, KX = 576, KY = 816, [bx, by, bs] = E.bar, C0 = [(bx - 13 * bs - KX) / ES, (by - 86 * bs - KY) / ES], CR = 25 * bs / ES;
    const horizon = (y) => (y - 500) / 312;                                            // how big somebody whose feet are at y is, beside her

    // the last lights: people of the village and of the train, each on their own step, going home up the path to the left
    const LAST = [['mother', 0.165, 4, 1.06, 0.1], ['postman', 0.272, 7, 1.12, 0.3], ['sailor', 0.38, -8, 0.98, 0.75, { bag: true }], ['nurse', 0.47, -5, 1.03, 0.5], ['merchant', 0.553, 4, 1.09, 0.05, { suitcase: true }]];
    const GONE = [[0, 0.625, 0], [1, 0.7, 3]];                                       // the two farthest: a small dark shape and its lamp
    const WAY = X.dense([[556, 602], [516, 589], [474, 577], [424, 566], [372, 557], [306, 549], [236, 543]], 16), onWay = (u) => { const k = clamp(u) * (WAY.length - 1), i = Math.min(WAY.length - 2, Math.floor(k)); return lp(WAY[i], WAY[i + 1], k - i); };
    const further = (u0, t) => { let u = u0; const n = 24, h = (t - 57.75) / n; for (let i = 0; i < n; i++) u += h * 0.36 * clamp((onWay(u)[1] - 516) / 86, 0.2, 1); return u; };   // they go as fast as their size says
    function goingHome(g, t, env) {
        const t2 = tw(t), LB = [-420, -1330, 900, 1400];
        for (const [kind, u0, dy] of GONE.slice().reverse()) { const u = further(u0, t2), [x, y] = onWay(u), h = (y - 516) * 1.36, k = h / 100, a = clamp((0.76 - u) / 0.12), st = Math.sin(t2 * 7.4 + kind * 2); if (a <= 0) continue; g.save(); g.globalAlpha = a; g.translate(x, y + dy * 0.2); g.scale(-k, k); X.walker(g, kind, st, '#1c4f7a', 0.5); g.restore(); g.save(); g.globalAlpha = a; P.glow(g, x - 16 * k, y - 36 * k, 26, '#ff9a3c', 0.7); P.glow(g, x - 16 * k, y - 36 * k, 8, '#ffe2a8', 1); g.restore(); }
        for (const [i, [who, u0, dy, cad, ph0, extra]] of [...LAST.entries()].reverse()) {
            const u = further(u0, t2), [x, y0] = onWay(u), y = y0 + dy * 0.3, h = (y0 - 516) * 1.36, s = h / 1190, a = clamp((0.74 - u) / 0.12); if (a <= 0) continue;
            const f = Math.floor(((t2 - 57.75) * cad * 0.92 + ph0) * 10 + 1e-6), q = ((f % 10) + 10) % 10 / 10, W = root.Neighbours[who] ?? root.Passengers[who], fl = Film.flick(t2, i);
            let lamp; const sp = Motion.sprite('e1last:' + who + q.toFixed(1), { x: LB[0], y: LB[1], w: LB[2], h: LB[3] }, env.k * 0.125, (c) => {
                const p = F.act.stroll(q, { stride: 118, lamp: (k) => { k.save(); k.scale(1.7, 1.7); Tin.draw(k, 1, 1); k.restore(); } });
                W.pose(c, { ...p, t: q * 1.1, ...(extra ?? {}), L: F.light({ to: [1, 0.12], w: 1.25, cool: 0.9 }) });
                // the air between: blue, except round the lamp they carry
                c.globalCompositeOperation = 'source-atop'; const A = c.createRadialGradient(250, -520, 90, 250, -520, 760), far = 0.3 + 0.36 * u0; A.addColorStop(0, '#1d5a8800'); A.addColorStop(0.35, '#1d5a88' + Math.round(150 * far).toString(16).padStart(2, '0')); A.addColorStop(1, '#1d5a88' + Math.round(255 * (0.24 + far)).toString(16).padStart(2, '0')); c.fillStyle = A; c.fillRect(...LB);
            });
            const bob = Math.abs(Math.cos(TAU * q)) * 6; lamp = [x - 236 * s, y - (560 - bob) * s];
            g.save(); g.globalAlpha = a; P.glow(g, lamp[0], y, 0.62 * h + 8, '#ff8f3e', 0.6 * fl, 0.24); P.glow(g, lamp[0], lamp[1], 0.75 * h + 10, '#ff9238', 0.4 * fl);
            g.save(); g.translate(x, y); g.scale(-s, s); sp.draw(g); g.restore();
            P.glow(g, lamp[0], lamp[1], 0.3 * h + 8, '#ff9a3c', 0.55 * fl); P.glow(g, lamp[0], lamp[1], 0.1 * h + 5, '#ffe6b0', 0.95 * fl); g.restore();
        }
    }

    // where the two hands are while they are joined, in the picture's units
    const joined = (t) => track(t, [[61.58, [508, 602]], [61.75, [505, 605], out], [61.83, [499, 604]], [62.0, [491, 604], out], [62.42, [489, 607]], [62.58, [489, 604]], [63, [488, 603]]]);
    // THE KEEPER: { dir: where she faces, p, x }
    // a point of somebody's head ((0, 0) is the chin) in the units of their figure, as Figure.person hangs it
    const headOf = (D, p) => { const q = F.spine(p.waist, p.neck, p.bulge ?? -4), H = p.head ?? {}, a = (H.rot ?? -0.05) + Math.atan2(p.neck[0] - p.waist[0], p.waist[1] - p.neck[1]) * 0.45, at = q.pt(D.headAt), c = Math.cos(a), n = Math.sin(a), k = D.headS ?? 1; return ([x, y]) => { const u = (H.turn ?? 1) < 0 ? (H.turnX ?? D.turnX ?? -14) - k * x : k * x, v = k * y; return [at[0] + u * c - v * n, at[1] + u * n + v * c]; }; };
    const K0 = { headAt: [Keeper.parts.HEAD_AT[0] - 24, Keeper.parts.HEAD_AT[1] - 2] }, GRIP = [86, -207];                              // the cap is held by its peak, the fingers on top, the thumb under it
    // where a point of the keeper's cap is in the picture when the girl wears it
    const girlCap = (t, [x, y]) => { const G = girlAt(t), a = G.p.head.capRot ?? -0.12, X0 = 1.42 * (x + 2), Y0 = 1.36 * (y + 222), v = headOf(Girl.D, G.p)([-2 + X0 * Math.cos(a) - Y0 * Math.sin(a), -166 + X0 * Math.sin(a) + Y0 * Math.cos(a)]), k = G.s * Girl.D.s; return [G.x + v[0] * k, G.y + v[1] * k]; };
    // the cap from the front, between one head and the other: (0, -222) is the middle of its band, as in Keeper.cap
    function capFront(g) {
        const f = F.painter(g, 'lit'), C = Keeper.parts.C, coat = F.MAT.COAT, L = F.light({ to: [1, 0.3], w: 0.9, cool: 0.9 });
        f([[-68, -224, 1], [-78, -266], [-86, -306, 1], [0, -322], [86, -306, 1], [78, -266], [68, -224, 1], [0, -206]], coat.base, F.cloth(L, coat, { core: 54, lit: 20 }), { local: coat.local });
        f([[-68, -224, 1], [0, -205], [68, -224, 1], [71, -249, 1], [0, -230], [-71, -249, 1]], '#8a2432', [{ mass: [[24, -260], [80, -260], [80, -200], [30, -200]], blur: 9, color: '#ff7a42', a: 0.9 }, { edge: [-3, 0], blur: 1, color: '#7e86c8', a: 0.7 }], { local: '#a82a30' });
        f([[-86, -306, 1], [-60, -317], [0, -322], [60, -317], [86, -306, 1], [60, -297], [0, -293], [-60, -297]], '#2c5c94', [{ edge: [0, -7], blur: 4, color: '#6fb1df', a: 0.9, spray: 0.6 }, { mass: [[40, -330], [90, -330], [90, -290], [46, -296]], blur: 7, color: '#ffcf98', a: 0.8 }], { local: '#46598a' });
        f([[-19, -262], [-13, -277], [0, -283], [13, -277], [19, -262], [13, -248], [0, -242], [-13, -248]], C.brass, [{ mass: [[4, -290], [24, -290], [24, -240], [8, -240]], blur: 3, color: '#ffe2a0', a: 1 }, { edge: [-5, 2], blur: 2.4, color: '#5a3418', a: 0.8 }], { local: '#d9a640' });
        g.save(); g.strokeStyle = '#6b431a'; g.lineWidth = 2; g.beginPath(); g.arc(0, -262, 8, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; g.moveTo(0, -262); g.lineTo(8 * Math.cos(a), -262 + 8 * Math.sin(a)); } g.stroke(); g.restore();
        f([[-60, -220, 1], [-32, -209], [0, -206], [32, -209], [60, -220, 1], [55, -199], [30, -183], [0, -178], [-30, -183], [-55, -199]], '#0c1222', [{ mass: [[-20, -184], [30, -190], [64, -214], [60, -176], [0, -168]], blur: 5, color: '#a8683e', a: 0.9 }, { edge: [2, 3], blur: 1, color: '#ffc98c', a: 0.9 }], { local: '#1c1f2b' });
    }
    function keeperAt(t) {
        const A = Keeper.act, br = Math.sin((t - 57.75) * TAU / 3.1), wind = 0.15 + 0.35 * Film.storm(t);
        const toPost = [1, -0.3], fromGirl = [-0.8, 0.28], g = sm(seg(t, 61.4, 61.92)), L = (dir) => lit(dir, g < 0.5 ? toPost : fromGirl, 1.05 * (0.35 + 0.65 * Math.abs(1 - 2 * g)), 0.9);
        const inside = (h, c = 0) => { const [x, y] = joined(t), a = h.a; return [(h.dir * (x - h.x)) / ES - 74 * Math.cos(a) + c, (y - KY) / ES - 74 * Math.sin(a)]; };
        // facing left, the lamp at her back
        const after = { waist: [-15, -632], neck: [70, -950 + 2.4 * br], bulge: -4, feet: [[-42, 0, 0], [80, 0, 0]], skirt: { back: -0.36, front: 0.17, len: 520, wind }, near: { at: [-58, -446 + 2 * br], s: 1, kind: 'hang', rot: 1.5, abs: 1 }, far: { at: [112, -452 + 2 * br], s: 1, kind: 'hang', rot: 1.42, abs: 1 }, head: { rot: -0.07, look: [4.4, 3], mouth: 'shut', brow: -2, tail: -0.1 } };
        const sigh = { ...after, waist: [-19, -629], neck: [84, -930 + 2 * br], bulge: -15, near: { ...after.near, at: [-42, -426 + 2 * br] }, far: { ...after.far, at: [124, -432 + 2 * br] }, head: { ...after.head, rot: 0.12, look: [3.2, 5.5], brow: 0, mouth: 'shut' } };
        const glance = { ...sigh, neck: [70, -936], head: { ...sigh.head, rot: 0.03, look: [-6.5, 2.5] } }, overShoulder = { ...glance, neck: [50, -944], bulge: -8, head: { ...glance.head, rot: -0.04, turn: -1, look: [4.6, 5] } };
        const pivot = { ...overShoulder, waist: [-12, -624], neck: [30, -938], feet: [[-14, 0, 0], [22, -16, 0.12]], skirt: { ...after.skirt, back: -0.2, front: 0.34 }, near: { ...after.near, at: [30, -470], rot: 1.2 }, far: { ...after.far, at: [96, -470], rot: 1.2 } };
        if (t < 58.955) return { dir: -1, x: KX, L: L(-1), p: track(t, [[58.2, after], [58.62, sigh], [58.7, sigh], [58.75, glance, lin], [58.83, overShoulder, lin], [58.92, pivot, lin]]) };
        // facing right: the crank
        const down = X.e1Down(t), a = -0.9 + Math.min(1, down) * 3 * TAU, cs = Math.cos(a), sn = Math.sin(a), turning = seg(t, 59.17, 59.33) * (1 - seg(t, 60.72, 60.85)), hit = t > 60.74 ? Math.exp(-(t - 60.75) * 7) * Math.cos((t - 60.75) * 22) : 0;
        const c = A.crank(a, { c: C0, r: CR }), crank = { ...c, waist: [-10 + 20 * cs, -622 + 16 * sn - 5 * hit], neck: [84 + 42 * cs, -926 + 40 * sn + 12 * hit], bulge: -14, feet: [[-74, 0, 0], [92, 0, 0]], skirt: { back: -0.38 - 0.06 * cs, front: 0.2 - 0.04 * cs, len: 516, wind: 0.3 },
            far: { at: [186, -700], s: 1, kind: 'flat', rot: -0.35, abs: 1 }, head: { rot: 0.06 + 0.05 * sn, look: track(t, [[59.42, [4, 6]], [59.58, [5.5, -3]], [60.4, [6, 0]], [60.75, [6, 2.5]]]), mouth: 'shut', brow: 2, tail: -0.12 - 0.1 * cs } };
        const half = { ...crank, waist: [-8, -626], neck: [46, -944], bulge: -6, feet: [[-20, -18, 0.2], [40, 0, 0]], skirt: { back: -0.16, front: 0.36, len: 516, wind: 0.5 }, near: { at: [140, -590], s: 1, kind: 'flat', rot: 0.1, abs: 1 }, far: { at: [140, -600], s: 1, kind: 'flat', rot: -0.3, abs: 1 }, head: { ...crank.head, rot: -0.02, look: [4.4, 6] } };
        const reach = { ...crank, neck: [78, -936], feet: [[-74, 0, 0], [66, -14, 0]], skirt: { back: -0.24, front: 0.3, len: 516, wind: 0.5 }, near: { ...crank.near, at: [crank.near.at[0] - 54, crank.near.at[1] + 22], kind: 'flat', rot: -0.25 } };
        if (t < 60.745) return { dir: 1, x: KX, L: L(1), p: track(t, [[59.0, half], [59.08, reach, lin], [59.17, crank, out]]) };
        // alone again: the hand stays, the head goes down, the hand forgets the crank
        const still = { ...crank, waist: [-14, -624 - 5 * hit], neck: [92, -926 + 12 * hit + 2.4 * br], head: { ...crank.head, rot: 0.08, look: [5.5, 3] } }, down1 = { ...still, waist: [-17, -625], neck: [82, -918 + 2.4 * br], bulge: -16, far: { ...still.far, at: [182, -676] }, head: { ...still.head, rot: 0.27, look: [3, 7.6], brow: 1 } };
        const hang = { at: [-92, -520], s: 1, kind: 'hang', rot: 1.86, abs: 1 }, alone = { ...down1, near: hang, skirt: { back: -0.36, front: 0.18, len: 518, wind } };
        if (t < 61.57) return { dir: 1, x: KX, L: L(1), p: track(t, [[60.75, crank], [60.92, still], [61.17, down1], [61.25, { ...down1, near: { at: [150, -560], s: 1, kind: 'hang', rot: 0.6, abs: 1 } }, into], [61.33, { ...down1, near: { at: [20, -500], s: 1, kind: 'hang', rot: 1.3, abs: 1 } }, lin], [61.42, { ...alone, near: { ...hang, at: [-104, -522], rot: 1.98 } }, out], [61.5, alone]]) };
        // somebody has her hand: the eyes, a blink and the head, then all of her
        const h1 = { a: 1.86, dir: 1, x: KX }, held = { ...alone, near: { at: inside(h1), s: 1, kind: 'hang', rot: 1.86, abs: 1 }, neck: [78, -920 + 2.4 * br] };
        const looks = { ...held, neck: [54, -932], bulge: -10, head: { rot: -0.16, turn: -1, turnX: -52, look: [3.8, 7.4], mouth: 'shut', brow: -4, blink: 0, tail: 0.1 } };
        if (t < 61.82) { const p = track(t, [[61.58, held], [61.67, { ...held, neck: [74, -924], head: { ...held.head, rot: 0.2, look: [-7, 6], brow: -3 } }, lin], [61.75, looks, lin]]); p.near = { ...p.near, at: inside(h1) }; return { dir: 1, x: KX, L: L(1), p }; }
        // facing left, down to the girl. What was her near hand is the far one now, and the girl keeps it; the near arm, her left, is free
        const x = KX, h2 = { a: 1.22, dir: -1, x }, feet = [[74, 0, 0], [-20, -14, 0.16]], soft = { rot: 0.1, look: [4.4, 6], mouth: 'shut', brow: -4, tail: -0.3 }, bare = { ...soft, cap: false, snow: false };
        const turned = { waist: [-14, -622], neck: [70, -926], bulge: -6, feet, skirt: { back: -0.2, front: 0.34, len: 518, wind: 0.4 }, near: { at: [20, -470], s: 1, kind: 'hang', rot: 1.2, abs: 1 }, far: { at: [0, 0], s: 1, kind: 'flat', rot: 1.22, abs: 1 }, head: soft };
        // the cap in her hand. grip: where its peak is held (figure units) · a: the way the fingers point · face: 1 its peak is where hers
        // was, 0 seen from the front, -1 turned round, its peak to the keeper. Handedness, a left hand (drawn as a right one, mirrored),
        // palm down, thumb under the peak: at her own head the fingers point back at her and the thumb is on our side; over the girl's
        // they point away from her and the thumb is on the far side, seen under the peak
        const take = (grip, a, o = {}) => { const fy = o.fy ?? 1, c = Math.cos(a) * 0.96, n = Math.sin(a) * 0.96, G = [60 * c + 30 * fy * n, 60 * n - 30 * fy * c], at = [grip[0] - G[0], grip[1] - G[1]];
            const cap = (q, A) => { q.save(); q.translate(grip[0] - A.mid[0], grip[1] - A.mid[1]); q.rotate(o.tilt ?? 0); q.scale((o.face < 0 ? -1 : 1) * (o.k ?? 1), o.k ?? 1); if (o.face === 0) { q.translate(64, 184); capFront(q); } else { q.translate(-GRIP[0], -GRIP[1]); Keeper.cap(q, 'lit', false); } q.restore(); };
            return { at, s: 1, kind: 'flat', rot: a, abs: 1, fy, ...(o.face === undefined ? {} : { hold: cap, burn: false }) }; };
        const bow = { ...turned, waist: [-18, -620], neck: [84, -916], bulge: -9, head: soft }, own = (p, d = [0, 0]) => { const v = headOf(K0, p)(GRIP); return [v[0] + d[0], v[1] + d[1]]; };
        const to = (d = [0, 0]) => { const [X0, Y0] = girlCap(t, GRIP); return [(KX - X0) / ES + d[0], (Y0 - KY) / ES + d[1]]; };
        const grab = { ...turned, waist: [-14, -622], neck: [74, -924], head: { ...soft, rot: 0.14 } }, dip = { ...turned, neck: [84, -914], bulge: -10, head: { ...soft, rot: 0.2, blink: 0.6 } }, off = { ...turned, waist: [-14, -624], neck: [70, -930], head: { ...bare, rot: 0.06 } }, give = { ...bow, waist: [-22, -616], neck: [104, -900], bulge: -12, head: { ...bare, rot: 0.14, look: [4.4, 7] } };
        const K = [
            [61.83, { ...turned, near: { at: [176, -664], s: 1, kind: 'flat', rot: -1.0, abs: 1 } }],
            [61.92, { ...grab, near: take(own(grab), -2.75) }], [62.0, { ...dip, near: take(own(dip), -2.75) }],
            [62.08, { ...off, near: take(own(off, [56, -96]), -2.45, { face: 1, tilt: -0.3 }) }],
            [62.17, { ...bow, head: { ...bare, rot: 0.1 }, near: take([318, -900], -0.18, { face: 0, k: 1.12, tilt: 0.12, fy: -1 }) }],
            [62.25, { ...give, near: take(to([-10, -84]), 0.1, { face: -1, k: 1.24, tilt: -0.1, fy: -1 }) }],
            [62.33, { ...give, neck: [108, -894], near: take(to([-36, -2]), 0.3, { fy: -1 }) }], [62.42, { ...give, neck: [110, -890], head: { ...give.head, mouth: 'smile' }, near: take(to([-36, -2]), 0.36, { fy: -1 }) }],
            [62.5, { ...give, neck: [104, -898], head: { ...give.head, mouth: 'smile' }, near: { at: [150, -690], s: 1, kind: 'flat', rot: 0.35, abs: 1, fy: -1 } }],
            [62.58, { ...give, neck: [98, -904], head: { ...give.head, mouth: 'smile', brow: -5 }, near: { at: [112, -560], s: 1, kind: 'hang', rot: 0.5, abs: 1 } }],
            [62.67, { ...give, neck: [96, -906 + 2 * br], head: { ...give.head, mouth: 'smile', brow: -5 }, near: { at: [70, -486], s: 1, kind: 'hang', rot: 1.15, abs: 1 } }],
            [62.83, { ...give, neck: [98, -905 + 2 * br], head: { ...give.head, mouth: 'smile', brow: -6, rot: 0.17 }, near: { at: [44, -470], s: 1, kind: 'hang', rot: 1.32, abs: 1 } }],
        ];
        let i = K.length - 1; while (i > 0 && t < K[i][0] - 0.01) i--;       // each of these is a drawing of its own: nothing is halfway between two of them
        const p = { ...K[i][1] }; p.far = { ...p.far, at: inside(h2) }; return { dir: -1, x, L: L(-1), p, shed: own(off, [56, -96]), cap: t < 62.07 ? 'on' : t < 62.32 ? 'hand' : 'girl' };
    }
    // THE GIRL: out from behind the tree, a run, the brakes, two mittens
    const PATH = [[599, 338], [610, 368], [622, 414], [642, 424], [712, 406], [770, 392], [808, 384]], GY = 808, GX = 384;
    const pathX = (y) => { let i = 0; while (i < PATH.length - 2 && PATH[i + 1][0] < y) i++; const [a, b] = [PATH[i], PATH[i + 1]]; return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0])); };
    const girlFeet = (t) => { const zEnd = 1610 / (GY - 500), z = track(t, [[59.68, 16.2], [61.42, zEnd + 0.62, lin], [61.54, zEnd, out]]), y = 500 + 1610 / z; return [pathX(y), y]; };
    // her lantern in the snow: she sets it down as she stops, because both her mittens are wanted. [x, y of its foot], the picture's units of one of its own
    const SET = { x: 437, y: 778, at: 61.41, front: 61.28 }, tin = (s) => 1.7 * s * Girl.D.s, setGlow = (s) => [SET.x - 2 * tin(s), SET.y - 34 * tin(s)];
    function girlAt(t) {
        if (t < 60.0 || !root.Girl) return null; const G = Girl, [x, y] = girlFeet(t), s = lerp((y - 516) * 1.3 / 1190, horizon(y) * ES, sm(seg(y, 610, 730))), pant = Math.sin((t - 61.5) * TAU * 1.9) * Math.exp(-Math.max(0, t - 61.5) * 0.9);
        const lan = (sw) => (c) => { c.save(); c.scale(1.7, 1.7); c.rotate(sw); G.lantern(c, 1 + 0.04 * Math.sin(t * 30)); c.restore(); };
        const run = () => { const ph = (t - 60) * 3, p = G.act.run(ph, { lamp: lan(0.18 * Math.sin(TAU * ph * 2 + 1)) }); return { ...p, feet: p.feet.map(([fx, fy, r]) => [fx * 0.62, fy, r]), head: { ...p.head, turn: 0.75, mouth: 'pant' } }; };
        const point = () => { const [hx, hy] = joined(Math.max(61.58, t)); return [(hx - x) / s / G.D.s, (hy - y) / s / G.D.s]; }, H = point();
        const L = F.light({ to: [1, -0.4], w: 0.75, cool: 0.9 }), base = { t, shawl: true, glow: 1, L };
        // where the wrist is when the fist's middle is over the foot of the lantern, `up` above the snow
        const S1 = s * G.D.s, over = (rot, up = 0) => [(SET.x - x) / S1 - 74 * Math.cos(rot), (SET.y - y) / S1 - 126 * 1.7 - up - 74 * Math.sin(rot)];
        if (t < 61.24) return { x, y, s, p: { ...run(), ...base } };
        // (no lower with the neck, no farther out: the end of the common legs, hidden behind her head, would come out in front of her face)
        const stoop = { ...G.act.stand(), waist: [-50, -430], neck: [94, -642], bulge: 14, feet: [[-84, 0, 0], [96, 0, 0]], skirt: { back: -0.1, front: 0.34, len: 520, wind: 0.6 }, near: { at: [-60, -470], s: 1, kind: 'fist', rot: -0.2 }, far: { at: over(1.1), s: 1, kind: 'palm', rot: 1.1, abs: 1 }, head: { rot: 0.03, look: [1.6, 0.4], mouth: 'pant', up: 0.4, wind: 0.6 } };
        if (t < SET.at) { const u = into(seg(t, 61.2, 61.45)), a = run(); return { x, y, s, p: { ...a, neck: lp(a.neck, stoop.neck, u), waist: lp(a.waist, stoop.waist, u), far: { ...a.far, at: lp(a.far.at, over(1.1, 60), u) }, ...base } }; }
        const q0 = G.act.pull(0, { at: H }), hold = { ...q0, head: { ...q0.head, wind: 0 } },
            rise = { ...hold, waist: [-40, -506], neck: [90, -752], bulge: 9, near: { ...hold.near, at: [H[0] - 118, H[1] + 60] }, far: { at: over(0.7, 84), s: 1, kind: 'palm', rot: 0.7, abs: 1 }, head: { rot: -0.08, look: [1.6, -1.6], mouth: 'pant', up: 0.7, wind: 0.3, brow: -2 } };
        let p = t < 61.49 ? stoop : t < 61.57 ? rise : hold;
        if (t > 61.57) {
            // the two hands stay; what moves is the face, the cap that comes down on it, and at the end the near mitten
            const at = (K) => { let i = K.length - 1; while (i > 0 && t < K[i][0] - 0.01) i--; return K[i][1]; }, N = hold.neck, down = at([[61.58, 0], [62.33, 20], [62.42, 26], [62.5, 10], [62.58, 0]]);
            p = { ...hold, waist: [hold.waist[0], hold.waist[1] + down * 0.4], neck: [N[0] - 6, N[1] + 7 * pant + down] };
            p.head = { rot: at([[61.58, 0.02], [61.83, -0.03], [62.25, -0.05], [62.33, 0.08], [62.42, 0.1], [62.5, 0.06], [62.58, 0.02], [62.67, -0.06], [62.75, -0.03]]), up: at([[61.58, 0.6], [62.08, 0.8], [62.25, 0.85], [62.33, 0.2], [62.5, 0.3], [62.58, 0.5], [62.67, 0.8]]),
                look: at([[61.58, [1.6, -1.4]], [61.92, [2, -2.2]], [62.08, [2.2, -3]], [62.25, [1.2, -3]], [62.33, [1.6, 0]], [62.58, [2, -1.6]], [62.67, [2.4, -1.7]]]), blink: at([[61.58, 0], [61.75, 1], [61.83, 0], [62.33, 1], [62.5, 0.2], [62.58, 0]]),
                mouth: at([[61.58, 'pant'], [61.92, 'shut'], [62.08, 'pant'], [62.33, 'shut'], [62.58, 'smile'], [62.67, 'grin']]), brow: at([[61.58, -2], [62.08, -4], [62.33, 2], [62.58, -3], [62.67, -5]]), cheek: t > 62.63 ? 0.6 : 0, wide: t > 62.05 && t < 62.3 ? 0.6 : 0.2, wind: 0,
                keeperCap: t > 62.32, capRot: at([[62.33, 0.1], [62.42, 0.16], [62.5, 0.12], [62.58, 0.09], [62.67, -0.4], [62.75, -0.34]]) };
            const v = headOf(G.D, p), vis = v([104, -170]);
            if (t > 62.49) p.near = at([[62.5, { at: [vis[0] - 30, vis[1] + 190], s: 1, kind: 'fist', rot: -0.8, abs: 1 }], [62.58, { at: [vis[0] + 4, vis[1] + 74], s: 1, kind: 'fist', rot: -1.3, abs: 1 }], [62.67, { at: [vis[0] - 4, vis[1] + 34], s: 1, kind: 'fist', rot: -1.35, abs: 1 }], [62.75, { at: [vis[0] - 24, vis[1] + 230], s: 1, kind: 'fist', rot: -0.7, abs: 1 }], [62.83, { ...hold.near, at: [hold.near.at[0] - 14, hold.near.at[1] - 26] }], [62.92, hold.near]]);
        }
        const gl = setGlow(s); return { x, y, s, set: true, p: { ...p, ...base, glowAt: [(gl[0] - x) / S1, (gl[1] - y) / S1] } };
    }
    const KBOX = [-700, -1330, 1400, 1390], GBOX = [-560, -900, 1120, 960], TREE = [[374, 380], [377, 560], [389, 608], [397, 621], [360, 627], [200, 628], [200, 900], [1600, 900], [1600, 380]], TRUNK = [...TREE.slice(0, 4), [400, 900], ...TREE.slice(7)];
    Shots.E1 = (g, t, env) => {
        const t2 = tw(t), tg = t < 61.49 ? Math.floor(t * 24 + 1e-6) / 24 : t2, K = keeperAt(t2), G = girlAt(tg), Z = E.cam(63), fl = Film.flick(t), k = Math.min(1.45, Z) * env.k;
        const she = cel(env, 'e1k', t2.toFixed(3), ES * k, KBOX, (q) => Keeper.pose(q, { ...K.p, t: t2, L: K.L, head: { ...K.p.head, blink: Math.max(K.p.head.blink ?? 0, blinks(t2, [58.42, 58.5, 59.75, 61.17])) } }));
        const kid = G && cel(env, 'e1g', tg.toFixed(3), G.s * k, GBOX, (q) => Girl.pose(q, G.p));
        const GL = G && (tg > SET.at ? setGlow(G.s) : [G.x + kid.out.far[0] * G.s, G.y + (kid.out.far[1] + 96) * G.s]);
        X.E1(g, t, env, {
            lights: goingHome, avoid: [[1, 1, 1, 1]].slice(1),
            people: (c, plane) => {
                if (plane === 'path') {
                    if (t > 59.7) {     // her light is there before she is: round the edge of the forked tree, and on the beaten snow
                        const u = sm(seg(t, 59.7, 60.15)), [px, py] = girlFeet(t), q = GL ?? [px + 8, py - 40], r = 30 + 250 * horizon(py);
                        c.save(); if (t < 60.4) c.clip(P.shape(TREE.map(([a, b]) => [a, b, 1]))); X.relit(c, env, 'e1Mid', X.plates.e1Mid, [-40, -40, 1680, 980], q[0], py - 6, r * 0.9, (G?.set ? 0.5 : 0.7) * u * fl); P.glow(c, q[0], q[1], r * 0.75, G?.set ? '#ff6a1c' : '#ff9238', 0.5 * u * fl); c.restore();
                    }
                    return;
                }
                if (plane !== 'mid') return;
                const last = (1 - seg(t, 57.9, 60.1)) ** 1.3; if (last > 0.01) { X.powder(c, t, [[1500, 706, 1200, 1.3, 1.5, 0.6, last], [1000, 742, 1000, 1.2, 1.35, 0.7, last], [1650, 668, 1100, 1, 1.7, 0.2, 0.9 * last], [700, 700, 800, 1, 1.25, 0.45, last], [1300, 770, 1300, 1.4, 1.2, 0.3, 0.9 * last]]); X.driven(c, t, 90, { seed: 'e1last', a: 0.5 * last, slope: 0.12 }); }
                let S2; const girl = () => { c.save(); if (G.y < 622.5) c.clip(P.shape(TRUNK.map(([a, b]) => [a, b, 1]))); if (tg > 61.4) S2 = ground('e1g', c, G.x - 70, G.y - 26, 150, 50); kid.draw(c, G.x, G.y, G.s); c.restore(); };
                if (G && t < SET.front) girl();
                // the keeper
                shade(c, KX - 6, KY + 2, 150, -150, 26, 0.5 * (1 - 0.6 * sm(seg(t, 61.2, 62)))); shade(c, KX, KY + 2, 100, -10, 6, 0.6);
                if (G && G.y > 700) shade(c, G.x - 4, G.y + 1, 70, -40, 8, 0.45);
                const down = G && t > SET.at; if (down) { shade(c, SET.x + 4, SET.y + 1, 32, 22, 6, 0.6); P.glow(c, SET.x - 4, SET.y + 4, 180, '#ff5e14', 0.6 * fl, 0.32); P.glow(c, SET.x - 2, SET.y + 3, 64, '#ff9838', 0.8 * fl, 0.34); }
                const S3 = down && ground('e1l', c, SET.x - 40, SET.y - 26, 80, 46), S1 = ground('e1k', c, KX - 110, KY - 34, 220, 66);
                she.draw(c, K.x, KY, ES, K.dir); sink(c, S1, K.p.feet.map(([fx, fy], i) => [K.x + K.dir * (fx + 16) * ES, KY + (i ? -3 : 2), 34, clamp(-fy / 16), i + 3]).filter((f) => f[3] < 1));
                // the girl
                if (G) {
                    // the lantern in the snow, behind her boots and before the coat. The foot of the frame is graded blue: its glass is painted redder to stay gold
                    if (G.set) {
                        const k = tin(G.s); P.glow(c, GL[0], GL[1], 130, '#ff7420', 0.6 * fl); P.glow(c, GL[0], GL[1], 44, '#ffa648', 0.7 * fl); c.save(); c.translate(SET.x, SET.y); c.rotate(0.05); c.scale(k, k); c.translate(0, -126); Girl.lantern(c, 1 + 0.04 * Math.sin(t2 * 30));
                        c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ffd292'; c.beginPath(); P.trace(c, [[-27, 61, 1], [8, 63, 1], [29, 59, 1], [25, 119, 1], [7, 124, 1], [-25, 121, 1]]); c.fill(); c.restore();
                    }
                    if (down) sink(c, S3, [[SET.x, SET.y, 20, 0, 9]]);
                    if (t >= SET.front) girl();
                    if (K.cap && t > 62.16 && t < 62.57) {     // over her head: the keeper's arm and what it holds, in front of the girl
                        const [h, m] = [K.p.near.at, she.out.near], q = F.spine(K.p.waist, K.p.neck, K.p.bulge), S = q.pt([-66, -888]), [E0] = F.ik(S, h, 262, 252, 1), sc = ([x, y]) => [K.x + K.dir * x * ES, KY + y * ES], path = new Path2D(), disc = (a, b, ra, rb) => { for (let i = 0; i <= 12; i++) { const c = sc(lp(a, b, i / 12)), r0 = lerp(ra, rb, i / 12); path.moveTo(c[0] + r0, c[1]); path.arc(c[0], c[1], r0, 0, TAU); } };
                        disc(E0, h, 26, 30); disc(h, m, 30, 40); if (K.cap === 'hand') disc(m, [m[0] + 60, m[1] + 60], 60, 80);
                        c.save(); c.clip(path); she.draw(c, K.x, KY, ES, K.dir); c.restore();
                    }
                    if (S2) sink(c, S2, G.p.feet.map(([fx, fy], i) => [G.x + (fx + 14) * G.s * Girl.D.s, G.y + (i ? -2 : 1), 24, clamp(-fy / 16), i + 5]).filter((f) => f[3] < 1));
                    if (G.set) P.glow(c, GL[0], GL[1], 36, '#ffae4c', 0.55 * fl); else { P.glow(c, GL[0], GL[1], 230 * G.s, '#ff9a42', 0.5 * fl); P.glow(c, GL[0], GL[1], 90 * G.s, '#ffe2a8', 0.5 * fl); }
                }
                // the snow that lay on the cap comes off with it
                if (t > 62.05 && t < 62.95 && K.shed) {
                    const r = Motion.rng('capsnow'), X0 = K.x + K.dir * K.shed[0] * ES, Y0 = KY + K.shed[1] * ES; c.save();
                    for (let i = 0; i < 80; i++) {        // it slides off the crown's low side and comes down past her shoulder
                        const u = r() ** 1.8, q = t - 62.045 - 0.13 * u - 0.05 * r(), e = 0.5 + 1.9 * r() ** 3, v = (e > 1.2 ? 980 : 400) * (0.75 + 0.5 * r()), dx = 30 * r() + 8, jy = 12 * r(); if (q < 0) continue;
                        const x = X0 + (187 - 150 * u) * ES + dx * Math.min(1, q * 3), y = Y0 + (-58 - 46 * u) * ES - jy + v * (q - 0.15 * (1 - Math.exp(-q / 0.15))); c.globalAlpha = 0.9 * clamp((e > 1.2 ? 1.2 : 1.5) - q * 1.7); P.dot(c, x, y, e, e * 0.85, 0, i % 5 < 2 ? '#ffe2bd' : '#cfe8f4');
                    }
                    c.restore();
                }
                breath(c, KX - 58, KY - 470, (t - 58.33) / 1.1, -46, 26, 0.3);
                if (t > 60.8) breath(c, KX + 84, KY - 466, (t - 60.92) / 1.0, 36, 22, 0.24);
                for (const b of [61.46, 61.8]) breath(c, GX + 38, GY - 236, (t - b) / 0.7, 26, 15, 0.32);
            },
        });
    };

    // --- E3 -----------------------------------------------------------------------------------------
    Shots.E3 = (g, t, env) => {
        const [x, y, s] = X.places.E3.bar, ls = 0.47 / bs * s, br = 1 + 0.035 * Math.sin((t - 69) * TAU / 2.6) + 0.35 * (Film.flick(t) - 1), lx = x + X.lampAt[0] * s, ly = y + X.lampAt[1] * s - 161 * ls;
        X.E3(g, t, env, { lamp: (c) => {
            X.gold(c, lx, ly + 120 * ls, 64, 0.8 * br); c.save(); c.translate(lx, y + 5); c.scale(1, 0.2); X.gold(c, 0, 0, 110, 0.75 * br); c.restore();
            c.save(); c.translate(lx, ly); c.scale(ls, ls); Lamp.draw(c, br); c.restore(); P.glow(c, lx, ly + 122 * ls, 22, '#ffc266', 0.75 * br); P.glow(c, lx, ly + 122 * ls, 8, '#fff0c4', 0.9 * br);
        } });
        Title.draw(g, env, t - 70.5, t - 72);
    };
})(window);
