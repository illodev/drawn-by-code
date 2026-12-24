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
//   13.50  near foot, and she stays on it: head down, eyes shut, the near mitten open round the lamp (0.3 s: half a step that does not come)
//   13.83  the flame comes back; eyes open on it, then ahead; 13.9 the mitten goes back to her chest, the lamp swings past and settles
//   14.25  far foot, quicker           15.00 near foot        14.87–15.2 a trunk close to us goes by       15.75 the cut finds a foot landing
// DEPTH · wood · bank with its poles · the line · HER SHADOW, prints, SHE, snow over her soles · powder · near drift · snow · one black trunk
//
// EXPOSURE · E1, 57.75–63   she shuts the crossing and thinks that was all
//   57.75  back to the lamp, looking after them (five and two shadows, each on their own step). Nothing but breath   «there they go»
//   58.25–58.60 a long breath out: the shoulders go down, the head follows; a slow blink at 58.5
//   58.75  the eyes, then the head (58.83), then the feet: she turns to the post; 59.17 the mitten closes on the crank
//   59.25–60.75 three turns, her weight goes round with it; the pole comes down                          «that's that»
//   60.75  it lands and trembles; she stops with it. The head sinks; 61.25 the mitten slides off the crank and hangs
//   59.75  the last of them has gone behind the forked tree, and a light grows there; 60.0 the girl looks out from behind it, 60.17 she is running
//          (on ones); 61.5 she brakes, 61.67 she is there, out of breath
//   61.75  her lantern slides on to her forearm, both mittens go out; 61.90 they have the keeper's
//   62.00  the keeper's eyes, 62.08 a blink and the head: 62.25 she is looking at her own hand     «what is this?»
//   62.42  the eyes go up to the girl
//   62.50  the girl throws her weight back; the arm stretches, the shoulder follows; 62.75 the keeper turns; 63.0 her first step
// DEPTH · wood · last lights · ground, forked tree, hut · THE GIRL while she is far · post, pole, crank · falling snow · KEEPER · GIRL (her
//   mittens over the keeper's) · snow over their soles · the lamp on the post · near dark · snow
// Camera: one push, slow until 60.4, closer on the two of them by 62.9, never still.
//
// E3, 69–75   nobody. The lamp is where she left it, on the post. Title 70.5, signature 72, snow falls off a bough at 71.8;
//   the camera comes to rest at 74.2: after that only the snow and the lamp's breath.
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
    // the snow in front of a sole that is down: she stands in it, not on it. w: how wide; warm 0..1; tone: the snow there
    function lip(g, x, y, w, warm, seed = 0, tone = '#2873a3') {
        const j = (i) => 0.05 * Math.sin(seed * 7.3 + i * 2.1), a = P.mix(tone, '#b06a42', warm * 0.7), b = P.mix('#8fcbe2', '#ffc98c', warm), T = [[x - w * 0.8, y + w * 0.05], [x - w * 0.56, y - w * (0.05 + j(1))], [x - w * 0.24, y - w * (0.13 + j(2))], [x + w * 0.08, y - w * (0.1 + j(3))], [x + w * 0.38, y - w * (0.15 + j(4))], [x + w * 0.64, y - w * (0.06 + j(5))], [x + w * 0.86, y + w * 0.05]];
        const G = g.createLinearGradient(0, y - w * 0.16, 0, y + w * 0.26); G.addColorStop(0, a); G.addColorStop(0.45, a); G.addColorStop(1, a + '00'); g.fillStyle = G;
        g.beginPath(); P.trace(g, [...T, [x + w * 0.6, y + w * 0.24], [x, y + w * 0.3], [x - w * 0.56, y + w * 0.24]]); g.fill();
        P.line(g, T.slice(1, 6), w * 0.045, b, 0.75, 0.4, 0.15); P.line(g, T.slice(2, 5).map(([u, v]) => [u + w * 0.03, v + w * 0.05]), w * 0.07, b, 0.28, 0.5, 0.2);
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
            near: { at: [n[0] + 206, n[1] + 408], s: 1, kind: 'flat', rot: -1.05 }, far: { ...w.far, at: [n[0] + 206, n[1] + 128] }, head: { ...walk.head, rot: 0.36, look: [1.4, 2.4], blink: 1, brow: 6 } };
        const p = F.blend(walk, brace, G); p.far.hold = w.far.hold; p.far.s = -1;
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
            c.draw(q, x, B.y, BS);
            for (const f of feet) if (f.age < 0.6) { const nearL = clamp(1 - (L[0] - f.x) / 330) * Math.min(1, k), up = f.age > 0.5 ? (f.age - 0.5) / 0.1 : 0; lip(q, f.x + 2, f.y + 7 + 5 * up, 40, nearL, f.i, '#1f6293'); }
            for (const f of feet) { const age = f.age * 1.5; if (age > 0.42 || f.i < 0) continue; const r = Motion.rng('b1kick' + f.i); for (let j = 0; j < 14; j++) { const vx = -30 - 190 * r(), vy = -(30 + 90 * r()), s = 0.9 + 1.9 * r(), X0 = f.x + (r() - 0.3) * 34 + vx * age - 160 * age * age, Y0 = f.y + 2 + vy * age + 330 * age * age; if (Y0 > f.y + 6) continue; q.save(); q.globalAlpha = clamp(1.3 - age * 3); P.dot(q, X0, Y0, s, s * 0.8, 0, P.mix('#9ad0e6', '#ffd29a', clamp(k) * 0.8)); q.restore(); } }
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
    const joined = (t) => track(t, [[61.9, [508, 602]], [62.02, [505, 606], out], [62.5, [505, 604]], [62.62, [495, 602], into], [62.75, [478, 598]], [63.0, [452, 596]]]);
    // THE KEEPER: { dir: where she faces, p, x }
    function keeperAt(t) {
        const A = Keeper.act, br = Math.sin((t - 57.75) * TAU / 3.1), wind = 0.15 + 0.35 * Film.storm(t);
        const toPost = [1, -0.3], fromGirl = [-0.8, 0.28], g = sm(seg(t, 61.35, 62.1)), L = (dir) => lit(dir, g < 0.5 ? toPost : fromGirl, 1.05 * (0.35 + 0.65 * Math.abs(1 - 2 * g)), 0.9);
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
        if (t < 61.87) return { dir: 1, x: KX, L: L(1), p: track(t, [[60.75, crank], [60.92, still], [61.25, down1], [61.33, { ...down1, near: { at: [150, -560], s: 1, kind: 'hang', rot: 0.6, abs: 1 } }, into], [61.42, { ...down1, near: { at: [20, -500], s: 1, kind: 'hang', rot: 1.3, abs: 1 } }, lin], [61.58, { ...alone, near: { ...hang, at: [-104, -522], rot: 1.98 } }, out], [61.75, alone]]) };
        // somebody has her hand
        const h1 = { a: 1.86, dir: 1, x: KX }, held = { ...alone, near: { at: inside(h1), s: 1, kind: 'hang', rot: 1.86, abs: 1 }, neck: [78, -920 + 2.4 * br] };
        const toHand = { ...held, neck: [48, -926 + 2 * br], bulge: -10, head: { rot: -0.24, turn: -1, look: [3.4, 8], mouth: 'shut', brow: -1, blink: 0, tail: 0.1 } }, toGirl = { ...toHand, neck: [44, -930 + 2 * br], head: { ...toHand.head, rot: -0.17, look: [4.6, 5.4], brow: -5 } };
        const pulled = { ...toGirl, waist: [-34, -624], neck: [4, -920], bulge: 4, feet: [[-74, 0, 0], [80, -8, 0.14]], skirt: { back: -0.24, front: 0.3, len: 518, wind: 0.4 }, far: { at: [104, -500], s: 1, kind: 'hang', rot: 1.25, abs: 1 }, head: { ...toGirl.head, rot: -0.14, look: [4.6, 5.4], mouth: 'smile' } };
        if (t < 62.745) { const p = track(t, [[62.0, held], [62.08, { ...held, head: { ...held.head, look: [-7, 6], blink: 0 } }, lin], [62.09, { ...toHand, neck: [66, -922], head: { ...toHand.head, rot: -0.12, look: [3.4, 7] } }, lin], [62.25, toHand, out], [62.36, toHand], [62.46, toGirl], [62.5, toGirl], [62.67, pulled, into]]); p.near = { ...p.near, at: inside(h1) }; return { dir: 1, x: KX, L: L(1), p }; }
        // and goes with it
        const x = track(t, [[62.75, KX - 4], [63.0, KX - 26]]), h2 = { a: 1.22, dir: -1, x }, face = { rot: 0.12, look: [4.6, 5.4], mouth: 'smile', brow: -5, tail: -0.3 }, foot = (sx, y, r) => [(KX - 0 - sx * 1 - (KX - x)) / ES, y, r];
        const turned = { waist: [-10, -622], neck: [66, -930], bulge: -6, feet: [[(x - (KX - 74 * ES)) / ES, 0, 0], [(x - (KX + 20 * ES)) / ES, -22, 0.2]], skirt: { back: -0.18, front: 0.36, len: 518, wind: 0.4 }, near: { at: [10, -470], s: 1, kind: 'hang', rot: 1.3, abs: 1 }, far: { at: inside(h2), s: 1, kind: 'flat', rot: 1.22, abs: 1 }, head: face };
        const goes = { ...turned, waist: [-14, -628], neck: [84, -938], feet: [turned.feet[0], [150, -34, -0.1]], skirt: { back: -0.4, front: 0.3, len: 518, wind: 0.4 }, near: { ...turned.near, at: [-52, -452], rot: 1.6 } };
        const p = track(t, [[62.75, turned], [63.0, goes, lin]]); p.far = { ...p.far, at: inside(h2) }; return { dir: -1, x, L: L(-1), p };
    }
    // THE GIRL: out from behind the tree, a run, the brakes, two mittens
    const PATH = [[599, 338], [610, 368], [622, 414], [642, 424], [712, 406], [770, 392], [808, 384]], GY = 808, GX = 384;
    const pathX = (y) => { let i = 0; while (i < PATH.length - 2 && PATH[i + 1][0] < y) i++; const [a, b] = [PATH[i], PATH[i + 1]]; return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0])); };
    const girlFeet = (t) => { const zEnd = 1610 / (GY - 500), z = track(t, [[59.7, 16.2], [61.5, zEnd + 0.62, lin], [61.67, zEnd, out]]), y = 500 + 1610 / z; return [pathX(y), y]; };
    function girlAt(t) {
        if (t < 60.0 || !root.Girl) return null; const G = Girl, [x, y] = girlFeet(t), s = lerp((y - 516) * 1.3 / 1190, horizon(y) * ES, sm(seg(y, 610, 730))), pant = Math.sin((t - 61.6) * TAU * 1.9) * Math.exp(-Math.max(0, t - 61.6) * 0.5);
        const lan = (sw, along = 0) => (c, A) => { c.save(); if (along && A) { const q = lp([0, 0], [lerp(A.W[0], A.E[0], 0.42) - A.mid[0], lerp(A.W[1], A.E[1], 0.42) - A.mid[1]], along); c.translate(...q); } c.scale(1.7, 1.7); c.rotate(sw); G.lantern(c, 1 + 0.04 * Math.sin(t * 30)); c.restore(); };
        const run = () => { const ph = (t - 60) * 3, p = G.act.run(ph, { lamp: lan(0.18 * Math.sin(TAU * ph * 2 + 1)) }); return { ...p, feet: p.feet.map(([fx, fy, r]) => [fx * 0.62, fy, r]), head: { ...p.head, turn: 0.75, mouth: 'pant' } }; };
        const point = () => { const [hx, hy] = joined(Math.max(61.9, t)); return [(hx - x) / s / G.D.s, (hy - y) / s / G.D.s]; }, H = point();
        const L = F.light({ to: [1, -0.4], w: 0.75, cool: 0.9 }), base = { t, shawl: true, glow: 1, L };
        if (t < 61.49) return { x, y, s, p: { ...run(), ...base } };
        const S = G.act.stand(), sw = 0.42 * Math.exp(-(t - 61.6) * 5) * Math.cos((t - 61.6) * 13);
        const brake = { ...S, waist: [-58, -520], neck: [-20, -800], feet: [[-60, 0, 0], [150, 0, -0.18]], skirt: { back: -0.1, front: 0.5, len: 520, wind: 0.8 }, near: { at: [-170, -560], s: 1, kind: 'fist', rot: -0.1 }, far: { at: [190, -560], s: 1, kind: 'palm' }, head: { rot: 0.08, look: [1.6, -0.6], mouth: 'pant', up: 0.3, wind: 0.6 } };
        const puff = { ...S, neck: [44, -806 + 10 * pant], waist: [-14, -536], bulge: 5, near: { at: [-70, -440], s: 1, kind: 'fist', rot: -0.1 }, far: { at: [168, -520], s: 1, kind: 'palm' }, head: { rot: 0.0, look: [1.6, -1.6], mouth: 'pant', up: 0.6, wind: 0.1, brow: -2 } };
        const take = (u) => { const q = G.act.pull(u, { at: H }); return { ...q, neck: [q.neck[0], q.neck[1] + 7 * pant * (1 - u)], head: { ...q.head, mouth: t > 62.55 ? 'smile' : t < 62.3 ? 'pant' : 'shut', wind: 0 } }; };
        const almost = { ...take(0), near: { ...take(0).near, at: [H[0] - 130, H[1] + 70] }, far: { ...take(0).far, at: [H[0] - 150, H[1] + 10] } };
        const u = track(t, [[62.46, 0], [62.5, -0.12], [62.7, 1, out], [63, 0.85]]);
        let p = t < 61.87 ? track(t, [[61.5, brake], [61.58, brake], [61.67, puff], [61.75, puff], [61.83, almost]]) : take(u);
        if (t > 62.6) { const k = sm(seg(t, 62.62, 62.83)), b = x - 0; p.feet = [[-84 - 92 * k, -46 * Math.sin(Math.PI * k), 0.1 * Math.sin(Math.PI * k)], [108 - 20 * k, 0, -0.1 * (1 - k)]]; p.waist = [p.waist[0] - 16 * k, p.waist[1]]; p.neck = [p.neck[0] - 16 * k, p.neck[1]]; }
        const along = sm(seg(t, 61.7, 61.84)); p = { ...p, far: { ...p.far, hold: lan(sw, along) } };
        return { x, y, s, p: { ...p, ...base, glow: 1 } };
    }
    const KBOX = [-700, -1330, 1400, 1390], GBOX = [-560, -900, 1120, 960], TREE = [[374, 380], [377, 560], [389, 608], [397, 621], [360, 627], [200, 628], [200, 900], [1600, 900], [1600, 380]], TRUNK = [...TREE.slice(0, 4), [400, 900], ...TREE.slice(7)];
    Shots.E1 = (g, t, env) => {
        const t2 = tw(t), tg = t < 61.6 ? Math.floor(t * 24 + 1e-6) / 24 : t2, K = keeperAt(t2), G = girlAt(tg), Z = E.cam(63), fl = Film.flick(t), k = Math.min(1.45, Z) * env.k;
        const she = cel(env, 'e1k', t2.toFixed(3), ES * k, KBOX, (q) => Keeper.pose(q, { ...K.p, t: t2, L: K.L, head: { ...K.p.head, blink: Math.max(K.p.head.blink ?? 0, blinks(t2, [58.42, 58.5, 59.75, 61.17, 62.0])) } }));
        const kid = G && cel(env, 'e1g', tg.toFixed(3), G.s * k, GBOX, (q) => Girl.pose(q, G.p));
        const GL = G && [G.x + (kid.out.far[0] + (tg > 61.79 ? -34 : 0)) * G.s, G.y + (kid.out.far[1] + 96) * G.s];
        X.E1(g, t, env, {
            lights: goingHome, avoid: [[1, 1, 1, 1]].slice(1),
            people: (c, plane) => {
                if (plane === 'path') {
                    if (t > 59.7) {     // her light is there before she is: round the edge of the forked tree, and on the beaten snow
                        const u = sm(seg(t, 59.7, 60.15)), [px, py] = girlFeet(t), q = GL ?? [px + 8, py - 40], r = 30 + 250 * horizon(py);
                        c.save(); if (t < 60.4) c.clip(P.shape(TREE.map(([a, b]) => [a, b, 1]))); X.relit(c, env, 'e1Mid', X.plates.e1Mid, [-40, -40, 1680, 980], q[0], py - 6, r * 0.9, 0.7 * u * fl); P.glow(c, q[0], q[1], r * 0.75, '#ff9238', 0.5 * u * fl); c.restore();
                    }
                    return;
                }
                if (plane !== 'mid') return;
                const girl = () => { c.save(); if (G.y < 622.5) c.clip(P.shape(TRUNK.map(([a, b]) => [a, b, 1]))); kid.draw(c, G.x, G.y, G.s); c.restore(); };
                if (G && t < 61.6) girl();
                // the keeper
                shade(c, KX - 6, KY + 2, 150, -150, 26, 0.5 * (1 - 0.6 * sm(seg(t, 61.2, 62)))); shade(c, KX, KY + 2, 100, -10, 6, 0.6);
                if (G && G.y > 700) shade(c, G.x - 4, G.y + 1, 70, -40, 8, 0.45);
                she.draw(c, K.x, KY, ES, K.dir);
                for (const [i, [fx, fy]] of K.p.feet.entries()) if (fy > -8) lip(c, K.x + K.dir * (fx + 14) * ES, KY + 6 + (i ? -3 : 2), 44, 0.25, i + 3, '#2a739f');
                // the girl
                if (G) {
                    if (t >= 61.6) girl();
                    if (tg > 61.5) for (const [i, [fx, fy]] of G.p.feet.entries()) if (fy > -8) lip(c, G.x + (fx + 12) * G.s * Girl.D.s, G.y + 4 + (i ? -2 : 1), 30, 0.5, i + 5, '#2a739f');
                    P.glow(c, GL[0], GL[1], 230 * G.s, '#ff9a42', 0.5 * fl); P.glow(c, GL[0], GL[1], 90 * G.s, '#ffe2a8', 0.5 * fl);
                }
                breath(c, KX - 58, KY - 470, (t - 58.33) / 1.1, -46, 26, 0.3);
                if (t > 60.8) breath(c, KX + 84, KY - 466, (t - 60.92) / 1.0, 36, 22, 0.24);
                for (const b of [61.62, 61.95, 62.38]) breath(c, GX + 38, GY - 236, (t - b) / 0.7, 26, 15, 0.32);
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
