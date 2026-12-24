// The village: C2 (31.5–34.5) which door? · C3 (34.5–39) somebody opens · D1 (42–45.75) everybody does.
// The set is set/village.js; C4, between them, is film/doorway.js.
//
// EXPOSURE SHEETS (people on twos; the second is the drawing's)
//
// C2 · the square, shut. The girl's door is the one with the wreath and the red bow (as in C3), on HER LEFT. Depth, back to front: sky, wood, houses with
//   their smoke, fir, well, sledge, the hush (all but that door goes a little darker), prints, SHE, her halo, powder, fence and eave, snow.
//   31.50  runs in from behind the fence, bent, the lamp ahead of her          «there it is»
//   32.25  the foot that brakes; head up, EYES on the farthest door (note 1)   «one… shut»
//   32.75  the last foot; the weight arrives, the lamp swings past her · 33.00 she has raised the lamp: the doors further left (note 2)  «shut»
//   33.17  the head over her shoulder: nothing that side either, the lamp sinks
//   33.40  ONE heart glows: somebody has come close to the light behind the wreath · 33.42 the corner of her eye · 33.50 the head · 33.58 all of her
//   33.83  sinks a little (anticipation) · 33.92 pushes off · 34.04 · 34.35 two steps, LEFT and up the snow, to that door. Cut on the move.
//
// C3 · the door. Depth: wood and far house, her own steps in the snow, wall, room, leaf, GIRL (inside: only right of the leaf's edge), her lantern on
//   its nail, light on the steps (the girl after it all the while), GIRL (on the sill), SHE, snow over her soles, post, bough, snow.
//   34.50  the last step to the door, still going left (the foot at 34.66)     «please»
//   35.25 · 35.50 · 35.75  three knocks: the knuckles on the boards (Village.KNOCK), half way back, a hand's width back; neck and head go in with them
//   35.92  waits · 36.17 the ear to the wood · 36.33 eyes, then the head, up to the shutters   «I can hear them»
//   36.67  draws right back · 36.75 · 37.00 two more, from the shoulder; the last one stays on the wood, the head sinks
//          (the first and the last blow shake the snow off the wreath)
//   37.50  the wood goes away from her fist, which stays in the air           «…»
//   37.75  eyes down · 38.00 the head after them: a child                       «oh»
//   38.08  the fist to the chest (anticipation) · 38.17–38.42 the arm goes out, all of it, low and round, eyes still on the girl   «there»
//   38.50  eyes, then (38.58) the head, along the arm: her own steps, coming out of the wood. Held to 39.
//   the girl: 37.5 hand on the edge of the leaf, walking it open · 38.08 lets go, one step on to the sill · 38.33 looks up and up · 38.67 looks where the arm says
//
// D1 · the square, opening: somebody hits a door, THAT door opens. The camera starts near the first fist and draws back until everybody is in.
//   42.33 · 42.50 · 42.67  the girl on 5 (near left)          → 42.75 opens: the smith. She lifts the lantern to him, points back, runs to the keeper
//   43.00 · 43.17 · 43.33  the keeper on 6 (near right)       → 43.50 opens: the postman. She points, goes down the steps, waits with the lamp up
//   43.58 · 43.75          the grandfather (from 0) on 2      → 43.90 the baker
//   44.00 · 44.17          the smith on the rail of the tower → 44.25 (3) the teacher, who comes down in front of the rail
//   44.67 · 44.83          the postman on 4                   → 45 the woodcutter
//   44.75 · 44.92          the boy (from 0) on 1              → 45 the mother
//   Depth: houses with their light, who is far (1, 2, 4, 3 on her stairs), fir, the boy (before it for his whole way), well, sledge, who is near, powder, fence, snow.
(function (root) {
    const V = Village, F = Figure, A = F.act, B = F.blend, P = PaintedLight, E = Ease, { lerp, clamp } = F.u, TAU = Math.PI * 2, tw = Film.twos, seg = E.seg, io = E.inOut;

    // --- tools ----------------------------------------------------------------------------------
    // key poses laid one over the other: [from, to, pose, ease]; each takes over from what there was
    const track = (t, base, keys) => keys.reduce((p, [a, b, q, e]) => { const k = b > a ? (e ?? io)(seg(t, a, b)) : +(t >= a - 1e-6); return k <= 0 ? p : k >= 1 ? q : B(p, q, k); }, base);
    // somebody, painted once a drawing at the size they have on the screen: { x, y, s, dir (1 faces right), box }
    const slots = {};
    function actor(g, env, id, t2, o, paint) {
        const s = o.s, b = o.box ?? [-780, -1460, 1440, 1540], k = env.k * s * (o.res ?? 1), S = slots[id] ??= { c: document.createElement('canvas') }, key = [t2.toFixed(4), k.toFixed(4), o.key ?? ''].join();
        if (S.key !== key) { S.c.width = Math.ceil(b[2] * k); S.c.height = Math.ceil(b[3] * k); const c = S.c.getContext('2d'); c.scale(k, k); c.translate(-b[0], -b[1]); S.out = paint(c); S.key = key; }
        g.save(); g.translate(o.x, o.y); g.scale(s * (o.dir ?? 1), s); g.drawImage(S.c, b[0], b[1], S.c.width / k, S.c.height / k); g.restore();
        const at = (p, dx = 0, dy = 0) => p && [o.x + (o.dir ?? 1) * s * (p[0] + dx), o.y + s * (p[1] + dy)]; return { near: at(S.out?.near), far: at(S.out?.far), lamp: at(S.out?.far, 0, 124) };
    }
    const lampOf = (swing, k = 1) => (c) => { c.save(); c.rotate(swing); Lamp.draw(c, k); c.restore(); };
    // light as it is on the screen, given to somebody who may be facing left
    const lit = (dir, o) => { const L = F.light(o); return dir < 0 ? F.flip(L) : L; };
    const blinks = (t, at) => at.reduce((b, a) => Math.max(b, [0.55, 1, 0.45][Math.round((t - a) * 12)] ?? 0), 0);
    // a breath in the cold: born at the mouth, carried off by the wind
    function breath(g, x, y, age, dir, k = 1, wind = 1) {
        if (age < 0 || age > 0.9) return; const u = age / 0.9, r = (10 + 40 * u ** 0.6) * k, X = x + (dir * 46 * u ** 0.5 - 90 * wind * u * u) * k, Y = y + (10 * u - 34 * u * u) * k;
        for (const [dx, dy, q, a] of [[0, 0, 1, 0.3], [-0.5, 0.2, 0.7, 0.2], [0.55, -0.3, 0.6, 0.18]]) { const G = g.createRadialGradient(X + dx * r, Y + dy * r, 0, X + dx * r, Y + dy * r, r * q), al = Math.round(255 * a * Math.min(1, u * 8) * (1 - u) ** 1.2).toString(16).padStart(2, '0'); G.addColorStop(0, '#d8edf6' + al); G.addColorStop(1, '#d8edf600'); g.fillStyle = G; g.fillRect(X + dx * r - r, Y + dy * r - r, 2 * r, 2 * r); }
    }
    // the shadow on the snow under somebody, thrown to (dx, dy): soft ellipses in a row, no filter (a blur costs the whole picture)
    function shade(g, env, x, y, w, dx, dy, a = 0.6) {
        g.save(); g.globalCompositeOperation = 'multiply'; const an = Math.atan2(dy, dx), L = Math.hypot(dx, dy);
        const blob = (cx, cy, rx, ry, k) => { g.save(); g.translate(cx, cy); g.rotate(an); g.scale(rx, ry); const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [u, v] of [[0, 1], [0.45, 0.85], [0.75, 0.35], [1, 0]]) G.addColorStop(u, `rgba(45,95,147,${v * k})`); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); };
        blob(x + dx * 0.55, y + dy * 0.6 + w * 0.04, L * 0.62 + w * 0.42, w * 0.2, a); blob(x, y + w * 0.02, w * 0.62, w * 0.13, a * 0.8); g.restore();
    }
    // standing IN the snow: what lies under the feet is kept before the figure is drawn, and put back over the soles that are down
    let keep = null;
    function inSnow(g, K, deep = 24) {
        const down = K.p.feet.filter(([x, y]) => y > -26 - Math.abs(x) * 0.3).map(([x, y]) => [K.x + K.dir * (x + 22) * K.s, K.y + (y > 0 ? y : Math.min(0, y + 26)) * K.s]); if (!down.length) return () => {};
        const m = g.getTransform(), k = m.a, w = 104 * K.s, h = deep * K.s, x0 = Math.min(...down.map((d) => d[0])) - 1.3 * w, y0 = Math.min(...down.map((d) => d[1])) - 2 * h, X = Math.floor(k * x0 + m.e), Y = Math.floor(k * y0 + m.f), W = Math.ceil(k * (Math.max(...down.map((d) => d[0])) + 1.3 * w - x0)) + 2, H = Math.ceil(k * (Math.max(...down.map((d) => d[1])) + 2.4 * h - y0)) + 2;
        const c = (keep ??= document.createElement('canvas')).getContext('2d'); keep.width = W; keep.height = H; c.drawImage(g.canvas, X, Y, W, H, 0, 0, W, H);
        return () => {
            const top = ([x, y], i) => [[-1.0, 0.5], [-0.72, -0.35], [-0.4, -0.75], [-0.12, -0.45], [0.2, -0.95], [0.55, -0.7], [0.85, -0.3], [1.1, 0.5]].map(([u, v], j) => [x + (u + (i ? 0.06 * ((j * 5) % 3 - 1) : 0)) * w, y + (i ? 0.85 : 1) * v * h]), lips = down.map(top);
            c.setTransform(k, 0, 0, k, m.e - X, m.f - Y); c.globalCompositeOperation = 'destination-in'; c.filter = `blur(${0.05 * h * k}px)`; const q = new Path2D(); down.forEach((d, i) => q.addPath(P.shape([...lips[i], [d[0] + 0.9 * w, d[1] + 2.2 * h], [d[0] - 0.9 * w, d[1] + 2.2 * h]]))); c.fill(q);
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(keep, X, Y); g.restore();
            for (const l of lips) P.line(g, l.slice(1, -1), 0.16 * h, '#e2f1f6', 0.55, 0.3, 0.3);
        };
    }
    // a print in the snow: the hole, and the lip it has thrown up
    function print(g, x, y, s) { g.save(); g.globalCompositeOperation = 'multiply'; for (const [k, a] of [[1, 0.35], [0.82, 0.35], [0.6, 0.4]]) { g.globalAlpha = a; P.dot(g, x, y + 3 * s, 64 * s * k, 19 * s * k, -0.08, '#3f86b8'); } g.restore(); P.line(g, [[x - 62 * s, y + 14 * s], [x - 10 * s, y + 23 * s], [x + 60 * s, y + 10 * s]], 6 * s, '#d4ecf5', 0.5, 0.3, 0.1); }
    // lamplight on snow: paint, not only a glow (a glow alone turns the blue white). k: how strong
    function gold(g, x, y, r, k) {
        g.save(); g.translate(x, y); g.scale(1, 0.34); const G = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [u, c, a] of [[0, '255,182,100', 0.86], [0.24, '252,142,64', 0.7], [0.5, '232,108,52', 0.36], [0.76, '190,84,70', 0.08], [1, '110,90,120', 0]]) G.addColorStop(u, `rgba(${c},${Math.min(1, a * k)})`);
        g.fillStyle = G; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
    }
    // the warm plate of the fir or the well, only as far as a lamp reaches
    let reach = null;
    function litBy(g, env, key, x, y, r, k) {
        const q = env.k, w = Math.ceil(2 * r * q), c = (reach ??= document.createElement('canvas')).getContext('2d'); reach.width = w; reach.height = w; c.setTransform(q, 0, 0, q, (r - x) * q, (r - y) * q);
        Film.plate(c, env, 'village.' + key + '.lit', { fir: V.warmFir, well: V.warmWell }[key], { box: [-80, -50, 1760, 1000] }); const G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, '#000'); G.addColorStop(0.35, '#000b'); G.addColorStop(1, '#0000'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = G; c.fillRect(x - r, y - r, 2 * r, 2 * r);
        g.save(); g.globalAlpha *= k; g.drawImage(reach, x - r, y - r, w / q, w / q); g.restore();
    }
    // The keeper for a door she stands at: the approved drawing (its bones, its collar), and
    //   far.fs 0..1, foreshortening: the far arm goes away from us, so we see it shorter, and its elbow shows before the
    //   chest instead of folding behind the belt (0: the whole length of the arm)
    // two of her: by night, and with the gold of a room on whatever faces it (the same navy under it)
    const herself = (coat) => F.person({ ...Keeper.D, coat,
        behind(f, g, q, L, p) {
            const h = p.arm; if (!h) return; const A = q.pt(Keeper.D.shF), l = lerp(514, Math.min(514, 1.03 * F.u.len(F.u.sub(h.at, A))), h.fs), [E, W] = F.ik(A, h.at, l * 0.53, l * 0.47, h.s ?? 1), a = Math.atan2(W[1] - E[1], W[0] - E[0]) + (h.rot ?? 0), mid = [W[0] + Math.cos(a) * 74, W[1] + Math.sin(a) * 74], LL = { ...L, w: Math.max(L.w, 0.6) * 1.5 };
            F.sleeve(f, A, E, W, Keeper.D.arm.w, LL, coat, { root: false, more: [F.shadow([q.pt([30, -970]), q.pt([110, -960]), q.pt([118, -830]), q.pt([30, -800])], 0.6, 16)] });
            g.save(); g.translate(...mid); h.hold(g); g.restore(); F.mitt(f, g, h.kind ?? 'palm', LL, { at: W, rot: a }); p.found.far = mid;
        },
    });
    const GILT = { mid: '#8f5a40', warm: '#dc9250', glow: '#f7b868', hot: '#ffe6ac' }, HER = { night: herself(F.MAT.COAT), gold: herself({ ...F.MAT.COAT, ...GILT }) };
    function she(c, p, who = 'night') {
        if (!p.far.fs) return HER[who].pose(c, p, 'lit'); const found = {};
        const out = HER[who].pose(c, { ...p, found, arm: p.far, far: { at: [p.waist[0] - 34, -372], s: 1, kind: 'none' } }, 'lit'); return { ...out, far: found.far };
    }
    // An open door in front of her (k 0..1). She stays the blue figure of the film: the night drawing, and over it the lit one only as far as the
    // light gets, a band on what faces the door that dies before the middle of her. It climbs from the ground.
    let gilt = null;
    function atDoor(c, p, night, door, k) {
        const out = she(c, { ...p, L: night }); if (k <= 0.01) return out;
        const m = c.getTransform(), q = (gilt ??= document.createElement('canvas')).getContext('2d'); gilt.width = c.canvas.width; gilt.height = c.canvas.height; q.setTransform(m); she(q, { ...p, L: door }, 'gold');
        const n = p.neck, C = q.createRadialGradient(n[0] + 140, n[1] - 80, 20, n[0] + 140, n[1] - 80, 190); C.addColorStop(0, 'rgba(255,158,64,0.17)'); C.addColorStop(0.55, 'rgba(255,150,60,0.09)'); C.addColorStop(1, 'rgba(255,150,60,0)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = C; q.fillRect(n[0] - 90, n[1] - 300, 420, 420);        // the cheek
        const mask = (G, st) => { for (const [u, a] of st) G.addColorStop(u, `rgba(0,0,0,${a})`); q.globalCompositeOperation = 'destination-in'; q.fillStyle = G; q.fillRect(-1200, -1700, 2600, 2000); };
        mask(q.createLinearGradient(112, 0, -20, -7.6), [[0, 1], [0.35, 0.92], [0.6, 0.45], [0.82, 0.1], [1, 0]]);        // it leans with her: 52 further forward at the shoulders
        if (k < 1) { const y = lerp(60, -1500, k); mask(q.createLinearGradient(0, y + 260, 0, y - 260), [[0, 1], [0.5, 0.5], [1, 0]]); }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(gilt, 0, 0); c.restore(); return out;
    }
    // a camera: about (cx, cy), k times closer; sprites keep one resolution all the shot
    function camera(g, env, k, cx, cy, top, fn) { g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); V.fix(Math.round(env.k * top * 100) / 100); try { fn(); } finally { V.fix(); g.restore(); } }

    // somebody on their feet, drawing by drawing from t0: what is planted stays where it is planted. gait(t, ph) → { a, st: half a stride and the part of the turn a foot is down, rate: turns a second, ph: a new count from here }
    function journey(t0, t1, o) {
        const out = []; let x = o.x, ph = o.ph ?? 0; const prints = [];
        for (let i = 0; ; i++) {
            const t = t0 + i / 12; if (t > t1 + 1e-6) break;
            const y = o.y(x), s = V.size(y) / 1190 * (o.k ?? 1), G = o.gait(t, ph), N1 = o.gait(t + 1 / 12, ph); ph = G.ph ?? ph; out.push({ t, x, y, s, ph, dir: o.dir });
            const n = ph + (G.rate ?? 0) / 12; for (const h of [0, 0.5]) { const c = Math.ceil(ph - h - 1e-6) + h; if (c < n - 1e-6 && G.rate) prints.push({ t: t + (c - ph) / (n - ph) / 12, x: x + o.dir * s * (G.reach ?? 100), y: o.y(x + o.dir * s * (G.reach ?? 100)), s }); }
            // the body goes on by what the foot that is down has gone back
            const v = [0, 0.5].map((h) => (((ph + h) % 1) + 1) % 1), d = n - ph, on = v.findIndex((q) => q + d < G.st); if (G.rate) { const a2 = N1.rate && N1.st === G.st ? N1.a : G.a, q = on < 0 ? null : v[on]; x += o.dir * s * (q == null ? d * 2 * G.a / G.st : G.a * (1 - 2 * q / G.st) - a2 * (1 - 2 * (q + d) / G.st)); } ph = n;
        }
        return { at: (t) => out[Math.max(0, Math.min(out.length - 1, Math.round((t - t0) * 12)))], prints };
    }
    // the ground climbs under a walk that goes into the picture: the foot in front is higher
    const uphill = (p, slope) => ({ ...p, feet: p.feet.map(([x, y, r]) => [x, y - x * slope, r]) });
    const longer = (p, k) => ({ ...p, feet: p.feet.map(([x, y, r]) => [x * k, y, r]) });

    // =============================================================================================
    // C2 · which door?
    // =============================================================================================
    const C2 = (() => {
        const T0 = 31.5, GO = 33.92, yOf = (x) => 745 + Math.max(0, x - 1030) * 0.21, STR = 1.15;
        const run = { a: 220 * STR, st: 0.42, reach: 220 }, slow = (a) => ({ a, st: 0.6, reach: a });
        const gait = (t) => (t < 32.25 - 1e-6 ? { ...run, rate: 1.8 } : t < 32.75 - 1e-6 ? { ...slow(lerp(150, 60, seg(t, 32.25, 32.75))), rate: 1.7, ...(t < 32.27 ? { ph: 1.6 } : {}) } : { rate: 0 });
        const J = journey(T0, 34.5, { x: 1404, y: yOf, dir: -1, ph: 0.15, gait }), stop = J.at(33.5);
        // and off again, to the left and up the snow, to the door that has glowed: the first drawing pushes off the near foot
        const RISE = 0.42, K2 = 0.66, J2 = journey(Math.round(GO * 12) / 12, 34.5, { x: stop.x, y: (x) => stop.y - (stop.x - x) * RISE, dir: -1, ph: 0.3, gait: () => ({ a: 220 * K2, st: 0.42, reach: 220 * K2, rate: 1.6 }) });
        return { J, J2, GO: Math.round(GO * 12) / 12, STR, K2, RISE };
    })();
    const heartK = (t) => 0.9 * io(seg(t, 33.29, 33.46)) + 0.1 * io(seg(t, 33.8, 34.4)) ;         // somebody comes close to the light behind the girl's door
    function keeperC2(t) {
        const j = C2.J.at(t), pant = Math.sin((t - 32.6) * TAU * 1.9) * (1 - 0.55 * seg(t, 32.7, 33.6)), sw = 0.05 + (t < 32.3 ? 0.09 * Math.sin(j.ph * TAU * 2) : -0.34 * Math.exp(-(t - 32.5) * 2.6) * Math.cos((t - 32.5) * 9) * +(t > 32.4)) + (t > C2.GO ? 0.1 * Math.sin((t - C2.GO) * 15) : 0), lamp = lampOf(sw, Film.flick(t));
        const up = (p) => uphill(p, 0.2), out = (p) => ({ ...p, far: { ...p.far, at: [p.far.at[0] + 56, p.far.at[1] + 84] } }), run = up(longer(out(A.run(j.ph, { lamp })), C2.STR)), brake = up({ ...A.walk(j.ph, { lamp, stride: lerp(150, 60, seg(t, 32.25, 32.75)), lean: 0.25 }), near: { at: [30, -700], s: 1, kind: 'fist', rot: -0.2 }, head: { rot: -0.1, look: [1.7, -0.9], mouth: 'pant', brow: -5 } });
        const st = (o) => ({ ...A.stand({ lamp }), waist: [-26, -622 + 5 * pant], neck: [66, -926 + 12 * pant], skirt: { back: -0.52, front: 0.2, len: 512, wind: 1 }, near: { at: [58, -704 + 6 * pant], s: 1, kind: 'flat', rot: -0.1 }, far: { at: [214, -640], s: 1, kind: 'palm', hold: lamp }, ...o });
        const heavy = st({ neck: [92, -900 + 12 * pant], head: { rot: 0.08, look: [1.8, -0.6], mouth: 'pant', brow: -2 }, far: { at: [270, -610], s: 1, kind: 'palm', hold: lamp } });
        const raised = st({ neck: [80, -944 + 8 * pant], head: { rot: -0.1, look: [2, -0.5], mouth: 'pant', brow: -5 }, far: { at: [318, -850], s: 1, kind: 'palm', rot: -0.12, hold: lamp } });
        const lower = { at: [280, -640], s: 1, kind: 'palm', hold: lamp };
        const side = { ...raised, head: { ...raised.head, rot: -0.04, look: [-2, 0.1] } };
        const back = st({ neck: [34, -938 + 6 * pant], head: { rot: -0.02, turn: -1, look: [1.8, -0.3], mouth: 'pant', brow: 1 }, far: lower });
        const corner = { ...back, head: { ...back.head, look: [-2, -0.6], brow: -4 } };
        const sees = st({ waist: [-26, -632], neck: [70, -950 + 4 * pant], head: { rot: -0.1, look: [1.9, -1.1], mouth: 'o', brow: -8 }, near: { at: [70, -760], s: 1, kind: 'flat', rot: -0.35 }, far: { ...lower, at: [286, -652] } });
        const coil = st({ waist: [-30, -596], neck: [96, -886], head: { rot: 0.0, look: [1.9, -1], mouth: 'shut', brow: -5 }, near: { at: [40, -640], s: 1, kind: 'fist' }, far: { ...lower, at: [240, -600] } });
        const go = (t) => {                                                                // to the door: the feet of a jog, the body thrown ahead of them
            const q = C2.J2.at(t), n = Math.round((t - C2.GO) * 12), w = longer(out(A.run(q.ph, { lamp })), C2.K2), k = [0.45, 0.8][n] ?? 1, p = uphill({ ...w, feet: w.feet.map(([x, y, r]) => [x, y * 0.7, r]), head: { rot: -0.06, look: [1.9, -0.9], mouth: 'pant', brow: -6 }, skirt: { ...w.skirt, back: lerp(-0.6, w.skirt.back * 0.92, k) } }, C2.RISE);
            return { ...q, p: k < 1 ? { ...B(coil, p, k), feet: p.feet, far: { ...B(coil.far, p.far, k), fs: 1 - k } } : p };
        };
        if (t > C2.GO - 1e-6) return go(t);
        const p = track(t, t < 32.25 - 1e-6 ? run : brake, [[32.67, 32.84, heavy, E.out], [32.84, 33.0, raised, E.out], [33.08, 33.09, side, E.linear], [33.09, 33.25, back, E.out], [33.41, 33.42, corner, E.linear], [33.42, 33.59, sees, E.out], [33.75, 33.84, coil]]);
        p.head = { ...p.head, blink: Math.max(p.head?.blink ?? 0, blinks(t, [32.75, 33.17])) };
        if (t > 32.67) p.far = { ...p.far, fs: io(seg(t, 32.6, 32.84)) };
        return { ...j, p };
    }
    // the night a little darker everywhere but round (x, y): the eye goes to what is left
    function hush(g, x, y, r, k) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; const G = g.createRadialGradient(x, y, r * 0.25, x, y, r); for (const [u, a] of [[0, 0], [0.4, 0.35], [1, 1]]) G.addColorStop(u, `rgba(74,104,146,${a * k})`); g.fillStyle = G; g.fillRect(-80, -50, 1760, 1000); g.restore(); }
    Shots.C2 = (g, t, env) => {
        const w = Film.storm(t), t2 = tw(t), K = keeperC2(t2), fl = Film.flick(t), u = seg(t, 31.5, 34.5), hk = heartK(t);
        camera(g, env, lerp(1.0, 1.045, u), 940, 600, 1.03, () => {
            V.square(g, t, env, { wind: w }); V.tin0(g);
            for (const q of ['fir', 'well', 'sledge']) V.thing(g, env, q);
            // one heart in one door glows: somebody in there
            hush(g, 930, 520, 620, 0.62 * io(seg(t, 33.2, 33.6))); V.heartGlow(g, hk, 1 + 2.4 * (Film.flick(t, 2) - 1));
            for (const J of [C2.J, C2.J2]) for (const q of J.prints) if (q.t <= t2 + 1e-6 && (J === C2.J2 || q.t < 32.7) && q.t < 34.4) print(g, q.x, q.y + 1, q.s);
            const lx = K.x + K.dir * 262 * K.s, ly = K.y;                                          // where the lamp is, about
            gold(g, lx, ly - 6, 235, 0.95 * fl); Film.lantern(g, lx, ly - 86, 170, 0.5 * fl); for (const q of ['fir', 'well']) litBy(g, env, q, lx, ly - 86, 230, 0.9 * fl);
            shade(g, env, K.x, K.y, 60, -K.dir * 74, 16, 0.7);
            const L = lit(K.dir, { to: [K.dir, 0.05], w: 0.95 });
            const cover = inSnow(g, K), a = actor(g, env, 'C2.keeper', t2, { ...K, res: 1.045 }, (c) => (K.p.far.fs ? she(c, { t: t2, ...K.p, L }) : Keeper.pose(c, { t: t2, ...K.p, L }, 'lit')));
            cover();
            Film.lantern(g, a.lamp[0], a.lamp[1], 60, 0.55 * fl);
            for (const b of [32.5, 33.05, 33.62]) breath(g, K.x + K.dir * 88 * K.s, K.y - 1010 * K.s, t - b, K.dir, 0.36, w);
            V.powder(g, t, w); K.lamp = a.lamp;
            Film.plate(g, env, 'village.front', (c) => V.front(c), { box: [-80, -50, 1760, 1000] });
        });
        Film.snow(g, t, env, { wind: w, warm: [[K.lamp[0], K.lamp[1], 120]] });
    };

    // =============================================================================================
    // C3 · somebody opens
    // =============================================================================================
    const C3 = { x: 926, y: 866, s: 640 / 1190, open: (t) => { const k = seg(t, 37.5, 38.33); return k < 0.16 ? 0.13 * (k / 0.16) ** 1.5 : 0.13 + 0.87 * E.out((k - 0.16) / 0.84); } };
    C3.hit = [(C3.x - V.KNOCK[0]) / C3.s - 74, (V.KNOCK[1] - C3.y) / C3.s];                     // the wrist when the knuckles are on the wood
    const KNOCKS = [35.25, 35.5, 35.75, 36.75, 37];
    function keeperC3(t) {
        const hit = C3.hit, br = Math.sin(t * TAU * 0.62), sw = 0.03 + 0.05 * Math.sin(t * 5.2) * Math.exp(-(t - 34.7) * 0.8) + 0.02 * Math.sin(t * 2.1) + KNOCKS.reduce((v, k) => v + (t >= k ? 0.06 * Math.exp(-(t - k) * 5) * Math.sin((t - k) * 16) : 0), 0), lamp = lampOf(sw, Film.flick(t));
        const far = { at: [272, -606 + 3 * br], s: 1, fs: 1, kind: 'palm', hold: lamp }, sk = { back: -0.44, front: 0.17, len: 518, wind: 0.8 };
        // u 1 the knuckles on the boards · 0 a good hand's width back, before the post · below 0 drawn right back; hard 0..1: how much of her goes with it.
        // The blow comes from the shoulder: the neck, the head and the hips go in with the fist and come out with it
        const K = (u, o = {}) => { const h = o.hard ?? 0, v = clamp(u, -0.5, 1), p = A.knock(clamp(u), { at: hit, lamp }); return { ...p, waist: [-17 + 10 * v * (0.5 + h), -632 + 4 * v], neck: [44 + (38 + 18 * h) * v + (o.lean ?? 0), -950 + (9 + 6 * h) * v + (o.dip ?? 0) + 3 * br], skirt: sk, far: { ...far, at: [far.at[0] - 12 * v, far.at[1] + 6 * v] }, near: { ...p.near, at: [hit[0] - 178 * (1 - u), hit[1] + 34 * (1 - u) + 20 * Math.max(0, -u)], rot: lerp(-0.34, 0.1, clamp(u)) }, head: { rot: (o.rot ?? 0) + 0.05 * v, look: o.look ?? [1.7, 0.1], mouth: o.mouth ?? 'shut', brow: o.brow ?? -1, blink: 0, ...(o.turn ? { turn: o.turn } : {}) } }; };
        // the arm between the blows: on the second it is on the wood, a drawing half way back, a drawing back
        const blow = (hard) => { for (const k of KNOCKS) { const n = Math.round((t - k) * 12); if (n >= 0 && n < 3) return [1, 0.34, hard ? -0.3 : -0.08][n]; if (n === -1) return hard ? -0.5 : -0.36; } return 0; };
        if (t < 34.75 - 1e-6) {                                                                 // the last step, from the right
            const n = Math.round((t - 34.5) * 12), w = A.walk([0.78, 0.92, 0.02][n], { lamp, stride: 104, lean: [0.55, 0.4, 0.25][n] });
            return { x: C3.x + [51.7, 25.6, 6.9][n], p: { ...w, far, near: { at: B([60, -700], K(0).near.at, (n + 1) / 4), s: 1, kind: 'fist', rot: -0.4 }, head: { rot: 0.02, look: [1.6, 0], mouth: 'pant', brow: -3 } } };
        }
        const ready = K(0.05, { mouth: 'pant', brow: -3 }), up = K(-0.36, { mouth: 'shut' });
        const wait = { ...K(-0.02, { brow: -4, look: [1.6, 0.2] }), near: { at: [hit[0] - 196, hit[1] + 86], s: 1, kind: 'fist', rot: -0.4 } };
        const listen = { ...K(0, { lean: 74, dip: 24, rot: 0.13, look: [2, 1], brow: 1 }), near: { at: [hit[0] - 116, hit[1] + 220], s: 1, kind: 'fist', rot: -0.5 } };
        const eyes = { ...listen, head: { ...listen.head, look: [1.9, -1.7], brow: -4 } }, above = { ...listen, neck: [26, -954 + 3 * br], head: { rot: -0.17, look: [1.9, -1.9], mouth: 'o', brow: -7, blink: 0 }, near: { at: [hit[0] - 160, hit[1] + 170], s: 1, kind: 'fist', rot: -0.45 } };
        const hold = K(1, { hard: 1, look: [1.6, 0.4], brow: 2, mouth: 'pant' }), spent = { ...K(1, { hard: 1, lean: -14, dip: 14 }), head: { rot: 0.25, look: [1.2, 2.2], mouth: 'shut', brow: 2, blink: t < 37.42 ? 0.75 : 0.5 } };
        const air = K(-0.02, { lean: -18, rot: -0.05, look: [1.6, -0.3], brow: -7, mouth: 'o' });
        const eyesDown = { ...air, head: { ...air.head, look: [1.5, 2.4] } }, down = { ...K(0, { lean: 34, dip: 16, rot: 0.18, look: [1.5, 2.2], brow: -5, mouth: 'o' }), near: { at: [hit[0] - 214, hit[1] + 100], s: 1, kind: 'fist', rot: -0.2 } };
        // «there»: the fist comes in to the chest, and the arm goes out from it, all of it, to where she has come from
        const gather = { ...down, neck: [70, -930 + 4 * br], near: { at: [66, -742], s: 1, kind: 'hang', rot: 0.1 } };
        const point = { ...gather, waist: [-24, -630], neck: [30, -946 + 4 * br], near: { at: [-536, -872 + 4 * br], s: -1, kind: 'flat', rot: 0.02 }, head: { rot: 0.16, look: [1.5, 2.2], mouth: 'pant', brow: -7, blink: 0 } };
        const aside = { ...point, head: { ...point.head, look: [-2.1, 0.6], rot: 0.1 } }, there = { ...point, head: { rot: -0.02, turn: -1, look: [1.9, 0], mouth: 'pant', brow: -5, blink: 0 } };
        let p;
        if (t < 35.92 - 1e-6) p = t < 35.17 - 1e-6 ? track(t, ready, [[35.0, 35.17, up, E.out]]) : K(blow(false), { mouth: 'shut', brow: 0 });
        else if (t < 36.66 - 1e-6) p = track(t, wait, [[36.0, 36.17, listen], [36.33, 36.34, eyes, E.linear], [36.34, 36.5, above, E.out]]);
        else if (t < 37.09 - 1e-6) p = K(blow(true), { hard: 1, look: [1.6, 0.1], brow: 2, mouth: blow(true) > 0.9 ? 'pant' : 'shut' });
        else p = track(t, hold, [[37.09, 37.34, spent], [37.5, 37.67, air, E.out], [37.75, 37.76, eyesDown, E.linear], [37.76, 38.0, down], [38.0, 38.09, gather], [38.09, 38.42, point, E.out], [38.5, 38.51, aside, E.linear], [38.51, 38.67, there, E.out]]);
        // the arm on its way out goes low and round, before the skirt, not through the chest
        if (t > 38.1 && t < 38.42 - 1e-6) { const n = Math.round((t - 38.0) * 12); p.near = { ...p.near, at: [[66, -742], [-96, -610], [-330, -640], [-496, -776], [-530, -858]][n - 1], s: n < 3 ? 1 : -1, kind: 'flat', rot: [0.1, 0.3, 0.2, 0.08, 0][n - 1] }; }
        p.head = { ...p.head, blink: Math.max(p.head.blink ?? 0, blinks(t, [35.97, 38.47])) };
        return { x: C3.x, p };
    }
    // the girl: her hand on the leaf, then the sill. Figure units of the shared floor; she is inside while the clip says so
    function girlC3(t) {
        const o = C3.open(t), [fx] = V.leafEdge(o), step = io(seg(t, 38.08, 38.33)), inside = step < 0.5, x = lerp(lerp(700, 664, E.out(seg(t, 37.5, 38.08))), 668, step), y = lerp(738, 772, step), s = C3.s * lerp(0.92, 1, step), G = Girl.act, br = Math.sin(t * TAU * 0.7 + 1);
        const hand = Girl.reach([(fx + 4 - x) / s, (530 - y) / s]), let_go = io(seg(t, 38.0, 38.25)), S = G.stand();
        const back = -Math.sin(Math.PI * seg(t, 37.5, 38.08)) * 26, wk = seg(t, 37.5, 38.08) * 2, stepUp = Math.sin(Math.PI * seg(t, 38.08, 38.33));
        const near = B({ at: [hand[0] - 40, hand[1]], s: hand[0] < 60 ? -1 : 1, kind: 'fist', rot: hand[0] < 0 ? Math.PI : 0, abs: 1 }, { ...S.near, at: [-96, -400 + 2 * br] }, let_go);
        const look = track(t, { v: [1.2, -0.6], up: 0.25 }, [[37.92, 38.0, { v: [1.6, -1.8], up: 0.35 }, E.linear], [38.08, 38.42, { v: [1.6, -2], up: 0.95 }], [38.58, 38.67, { v: [2.2, -1.5], up: 0.8 }, E.linear]]);
        const p = { ...S, neck: [30 + back, -816 + 3 * br], feet: [[-70 + 30 * stepUp, -26 * Math.abs(Math.sin(Math.PI * wk)) * (1 - step), 0], [66 + 20 * stepUp, -70 * stepUp, -0.15 * stepUp]], near, far: { ...S.far, at: [98, -444 + 2 * br] }, room: true, head: { rot: -0.03, look: look.v, up: look.up, mouth: t < 38.2 || t > 38.75 ? 'shut' : 'o', brow: lerp(0, -4, seg(t, 37.9, 38.2)), blink: blinks(t, [38.09]) } };
        return { x, y, s, inside, fx, p };
    }
    // the way she has come: her own steps, out of the wood and over the rise, to where she stands
    const WAY = [[1004, 872, 0.5], [1052, 838, 0.46], [1104, 838, 0.42], [1138, 798, 0.38], [1182, 790, 0.34], [1204, 752, 0.3], [1238, 738, 0.26], [1250, 705, 0.225], [1275, 688, 0.19], [1280, 662, 0.16], [1297, 646, 0.135], [1299, 628, 0.115], [1310, 615, 0.1]];
    Shots.C3 = (g, t, env) => {
        const w = Film.storm(t), t2 = tw(t), o = C3.open(t2), fl = Film.flick(t), K = keeperC3(t2), Gk = t > 37.5 ? girlC3(t2) : null, S = C3.s, hot = io(seg(t2, 37.55, 38.2)), BOX = { box: [-80, -50, 1760, 1000], res: 1.04 };
        const PL = (key, fn) => Film.plate(g, env, 'c3.' + key, fn, BOX);
        camera(g, env, lerp(1.0, 1.045, seg(t, 34.5, 39)), 790, 440, 1.04, () => {
            PL('back', (c) => { V.doorBack(c); for (const q of WAY) print(c, ...q); });
            { const j = KNOCKS.reduce((v, k) => v + (t >= k - 1e-6 && t < k + 0.12 ? [-2, 1.1, -0.5][Math.floor((t - k) * 24 + 1e-6)] ?? 0 : 0), 0); g.save(); g.translate(j, 0); V.bigDoor(g, o, fl); g.restore(); }      // the leaf rattles in its frame
            const lx = K.x - 322 * S, ly = C3.y - 414 * S, kk = 1 - 0.5 * hot;                     // her lamp, before the door: on the planks, the post, the steps
            const lampOnWood = () => { Film.lantern(g, lx - 14, ly, 300, 1.05 * fl * kk); Film.lantern(g, lx - 30, ly + 30, 120, 0.7 * fl * kk); gold(g, lx + 30, C3.y - 6, 330, 0.8 * fl * kk); };
            const girl = () => { const L = lit(1, { to: [0.95, -0.35], w: 0.75, cool: 0.35 }); actor(g, env, 'C3.girl', t2, { ...Gk, box: [-420, -900, 900, 960], res: 1.04 }, (c) => Girl.pose(c, { t: t2, ...Gk.p, L }, 'lit')); };
            const inRoom = () => { g.save(); g.beginPath(); g.rect(Gk.fx - 13, V.DOOR.y0, V.DOOR.x1 - Gk.fx + 13, V.DOOR.y1 - V.DOOR.y0); g.clip(); shade(g, env, Gk.x, Gk.y, 80, 20, 14, 0.5); girl(); g.restore(); };
            lampOnWood(); V.tin3(g, 0, { swing: 0.03 * w * Math.sin(t * 2.6) }); V.bigLight(g, o, fl); for (const k of KNOCKS) V.knockDust(g, t - k); V.wreathSnow(g, t - KNOCKS[0], 1); V.wreathSnow(g, t - KNOCKS[4], 2);
            if (Gk?.inside) inRoom(); else if (Gk) { shade(g, env, Gk.x + 4, Gk.y, 190, 30, 60, 0.4); girl(); }
            // her: lit by her own lamp, then by the whole room
            shade(g, env, K.x + 10, C3.y, 190, 170 + 90 * hot, 34, 0.62);
            const L = lit(-1, { to: [-0.75, 0.55], w: 0.85, cool: 1 }), LD = lit(-1, { to: B([-0.8, 0.7], [-1, 0.1], io(seg(t2, 37.7, 38.25))), w: 1.45, cool: 0.8 });
            const cover = inSnow(g, { ...K, y: C3.y, s: S, dir: -1 }), a = actor(g, env, 'C3.keeper', t2, { x: K.x, y: C3.y, s: S, dir: -1, res: 1.04 }, (c) => atDoor(c, { t: t2, ...K.p }, L, LD, hot));
            cover(); Film.lantern(g, a.lamp[0], a.lamp[1], 120, 0.42 * fl);
            for (const [b, d] of [[34.6, 1], [35.9, 1], [36.5, 1], [37.2, 1], [37.75, 1], [38.2, 1], [38.72, -1]]) breath(g, K.x - d * 104 * S, C3.y - 1006 * S, t - b, -d, 1, w * 0.5);
            PL('front', (c) => V.doorFront(c)); V.bough(g, t, w); K.lamp = a.lamp;
        });
        Film.snow(g, t, env, { wind: w * 0.8, n: 260, seed: 'c3', warm: [[K.lamp[0], K.lamp[1], 210]], avoid: [[K.x - 40, 330, 110, 150], [700, 470, 90, 130], [630, 460, 150, 320]] });
    };

    // =============================================================================================
    // D1 · everybody opens
    // =============================================================================================
    // Why a door opens is always on the picture: somebody has just hit it. The girl's fist at 5, the keeper's at 6, and from there the neighbours do it for one another.
    const OPENS = [41.5, 45, 43.9, 44.25, 45, 42.75, 43.5], SHUT = [42.4, 45.3, 44.5, 44.65, 45.25, 43.2, 44.0];        // door by door, its number the house's
    const HITS = { girl: [42.3333, 42.5, 42.6667], keeper: [43, 43.1667, 43.3333], grandfather: [43.5833, 43.75], smith: [44, 44.1667], postman: [44.6667, 44.8333], boy: [44.75, 44.9167] };
    const TINS = (k) => (sw) => (c) => { c.save(); c.rotate(sw); c.scale(k, k); Tin.draw(c, 1, 1); c.restore(); };
    // the snow a blow shakes off the lintel (or the rail): so that a fist of ten pixels is seen to have hit. from: the line it comes off
    const SHAKEN = { girl: [[128, 540], [196, 548], 1], keeper: [[1420, 452], [1520, 446], 1], smith: [[384, 640], [400, 700], 0.7], postman: [[1222, 470], [1296, 474], 0.8], boy: [[548, 446], [604, 452], 0.6], grandfather: [[1054, 440], [1092, 440], 0.6] };
    function shaken(g, t) {
        for (const id in HITS) HITS[id].forEach((k, n) => { const age = t - k; if (age < 0 || age > 0.6) return; const r = Motion.rng('sh' + id + n), [a, b, q] = SHAKEN[id]; g.save(); g.fillStyle = '#d8eef8'; for (let i = 0; i < 16; i++) { const u = r(), d = 0.05 * r(), v = age - d, x = lerp(a[0], b[0], u) + (r() - 0.5) * 30 * v, y = lerp(a[1], b[1], u) + (30 * v + 330 * v * v) * (0.7 + 0.6 * r()) * (0.5 + 0.5 * q), s = (1 + 2.2 * r() * r()) * q; if (v < 0) continue; g.globalAlpha = 0.9 * clamp(2 - v / 0.3); P.dot(g, x, y, s, s, 0, '#d8eef8'); } g.restore(); });
    }
    // Everybody's fist lands here from their feet when the elbow is still bent (units of their own figure)
    const HIT = [322, -858];
    // u of the blow, drawing by drawing: 1 on the wood · 0 a hand's width off · -0.4 drawn back for the first
    const bang = (t, hits) => { for (const k of hits) { const n = Math.round((t - k) * 12); if (n === 0) return 1; if (n === -1) return k === hits[0] ? -0.45 : -0.12; } return t < hits[0] ? 0 : -0.05; };
    function hitting(u, lamp, o = {}) { const v = clamp(u, -0.5, 1), p = A.knock(clamp(u), { at: HIT, lamp }); return { ...p, waist: [-14 + 14 * v, -632 + 4 * v], neck: [48 + 44 * v, -950 + 12 * v], near: { ...p.near, at: [HIT[0] - 168 * (1 - u), HIT[1] + 40 * (1 - u)], rot: lerp(-0.36, 0.1, clamp(u)) }, far: { at: [270, -606], s: 1, kind: 'palm', hold: lamp }, head: { rot: 0.05 * v, look: [1.7, 0], mouth: 'shut', brow: 1, blink: 0 }, ...o }; }
    // what they do standing: by the second, the pose and, once there is a door open before them, the light of its room
    const ROOM = (dir) => lit(dir, { to: [dir, 0.02], w: 1.7, cool: 0.35 }), OWN = (dir) => lit(dir, { to: [dir, 0.05], w: 0.95, cool: 0.7 });
    const ACTS = {
        // her whole arm against the door of people three times her size; when it opens, the lantern goes up to whoever is there and the other arm says where
        girl(t) {
            const lamp = TINS(2.2)(0.05 + 0.05 * Math.sin(t * 9)), low = { at: [286, -640], s: 1, kind: 'palm', hold: lamp }, high = { at: [352, -960], s: 1, kind: 'palm', rot: -0.15, hold: lamp }, S = Girl.act.stand();
            const K = (u) => { const v = clamp(u, -0.5, 1); return { ...S, waist: [-12 + 14 * v, -540], neck: [44 + 62 * v, -816 + 12 * v], near: { at: [400 - 262 * (1 - u), -836 + 168 * (1 - clamp(u))], s: 1, kind: 'fist', rot: lerp(-0.5, 0.05, clamp(u)) }, far: low, head: { rot: -0.1 + 0.08 * v, look: [1.6, -1], mouth: 'o', brow: -3, blink: 0 } }; };
            if (t < 42.75 - 1e-6) return { p: K(bang(t, HITS.girl)) };
            const air = K(0), up = { ...K(-0.2), neck: [14, -816], near: { at: [90, -640], s: 1, kind: 'fist', rot: -0.3 }, far: high, head: { rot: -0.24, look: [1.7, -2], up: 0.7, mouth: 'o', brow: -6, blink: 0 } };
            const there = { ...up, neck: [24, -814], near: { at: [-440, -690], s: -1, kind: 'flat', rot: 0.02 }, head: { rot: -0.2, look: [1.6, -1.8], up: 0.6, mouth: 'pant', brow: -6, blink: 0 } }, turn = { ...there, waist: [-10, -536], neck: [20, -808], near: { at: [40, -560], s: 1, kind: 'fist', rot: 0 }, far: { at: [170, -600], s: 1, kind: 'palm', hold: lamp }, head: { rot: 0, turn: -1, look: [1.6, 0], mouth: 'pant', brow: -3, blink: 0 } };
            return { p: track(t, air, [[42.83, 43.0, up], [43.0, 43.17, there, E.out], [43.25, 43.34, turn]]), L: ROOM(-1), more: { room: true, glowAt: [400, -760] } };
        },
        keeper(t) {
            const lamp = lampOf(0.05 + 0.04 * Math.sin(t * 8)); if (t < 43.5 - 1e-6) return { p: hitting(bang(t, HITS.keeper), lamp, {}) };
            const air = hitting(-0.05, lamp), told = { ...air, neck: [60, -950], near: { at: [70, -730], s: 1, kind: 'hang' }, far: { at: [300, -760], s: 1, kind: 'palm', hold: lamp }, head: { rot: 0.02, look: [1.7, 0], mouth: 'o', brow: -5, blink: 0 } };
            const there = { ...told, neck: [30, -950], near: { at: [-520, -800], s: -1, kind: 'flat', rot: 0 }, head: { ...told.head, mouth: 'pant' } };
            return { p: track(t, air, [[43.58, 43.67, told], [43.67, 43.84, there, E.out]]), L: ROOM(1), gilt: io(seg(t, 43.5, 43.92)) };
        },
        // the last of her: at the edge of the light, the lamp up, looking back for them
        beacon(t) {
            const lamp = lampOf(0.04 * Math.sin(t * 7)), turn = { ...A.stand({ lamp }), near: { at: [20, -640], s: 1, kind: 'hang' }, far: { at: [190, -650], s: 1, kind: 'palm', hold: lamp }, head: { rot: 0, look: [1.6, 0], mouth: 'pant', brow: -2, blink: 0 } }, br = Math.sin(t * 12);
            const up = { ...turn, waist: [-17, -632], neck: [50, -950 + 5 * br], near: { at: [-6, -640], s: 1, kind: 'hang' }, far: { at: [366, -858], s: 1, kind: 'palm', rot: -0.1, hold: lamp }, head: { rot: -0.05, turn: -1, look: [1.8, -0.2], mouth: 'o', brow: -6, blink: 0 } }, call = { ...up, neck: [28, -954], near: { at: [-330, -900], s: -1, kind: 'palm', rot: 0.2 } };
            return { p: track(t, turn, [[44.92, 45.17, up, E.out], [45.25, 45.42, call, E.out], [45.5, 45.67, { ...call, near: { ...call.near, at: [-190, -1010], s: -1 } }]]) };
        },
        // a neighbour at a neighbour's: they hit it, and when it opens they stand back a little and hold the lantern to whoever is there
        fist(t, W) {
            const lamp = TINS(1.6)(0.04 * Math.sin(t * 8)), hits = HITS[W.id], op = hits[hits.length - 1] + 0.0834, face = { mouth: 'o', brow: -3, blink: 0 }; if (t < op + 0.08) return { p: hitting(bang(t, hits), lamp, { head: { rot: 0.02, look: [1.6, -0.3], ...face } }) };
            const air = hitting(-0.05, lamp, { head: { rot: 0, look: [1.6, -0.4], ...face } }), show = { ...air, neck: [36, -946 + 4 * Math.sin(t * 9)], near: { at: [-20, -640], s: 1, kind: 'hang' }, far: { at: [296, -720], s: 1, kind: 'palm', hold: lamp }, head: { rot: -0.04, look: [1.7, -0.6], ...face, mouth: 'smile' } };
            return { p: track(t, air, [[op + 0.25, op + 0.5, show]]), L: ROOM(W.dir) };
        },
    };
    // Who, and what they do one thing after another. A walk: way = [x, y, size of 1.75 m there, turns of the walk there (or none: by the length of the stride)],
    // n drawings a turn, so a walk is n drawings and no more; at: when it starts, or by: when it arrives; out: the turn at which they are through their door.
    // A stand: hold = [x, y], act. z: their place in the depth when it is not their y (one place for a whole pass).
    const CAST = [
        { id: 'girl', k: 0.575, does: [
            { by: 42.25, n: 6, gait: 'run', dir: -1, way: [[700, 792], [420, 812], [208, 806]] }, { at: 42.25, hold: [208, 806], dir: -1, act: 'girl' },
            { at: 43.4167, n: 6, gait: 'run', way: [[208, 806], [320, 842], [640, 856], [1500, 860]] }] },
        { id: 'keeper', does: [
            { by: 42.9167, n: 8, gait: 'jog', way: [[1080, 800], [1290, 752], [1370, 716], [1440, 682]] }, { at: 42.9167, hold: [1440, 682], act: 'keeper' },
            { at: 44, n: 8, gait: 'jog', way: [[1440, 682], [1456, 762], [1464, 848]] }, { at: 'end', hold: [1464, 848], act: 'beacon' }] },
        { id: 'grandfather', door: 0, does: [{ by: 43.5, n: 7, stairs: 0, way: [[916, 563, 147, 0], [926, 565, 148, 0.5], ['stairs', 0], [955, 634], [1016, 596]] }, { at: 43.5, hold: [1016, 596], act: 'fist' }] },
        { id: 'boy', door: 0, k: 0.66, z: 700, does: [{ by: 44.6667, n: 4, gait: 'run', dir: -1, way: [[922, 563, 147, 0], [916, 565, 148, 0.4], [900, 620], [862, 706], [740, 742], [650, 704], [612, 622]] }, { at: 44.6667, hold: [612, 622], dir: -1, act: 'fist' }] },
        { id: 'smith', bend: 0.75, up: [0.35, 0.95], door: 5, does: [{ by: 43.9167, n: 7, gait: 'jog', way: [[108, 761, 217, 0], [130, 768, 220, 0.5], [190, 808, 231, 1.05], [308, 818]] }, { at: 43.9167, hold: [308, 818], act: 'fist' }] },
        { id: 'postman', bend: 0.75, up: [0.4, 0.9], out: 0.45, door: 6, does: [{ by: 44.5833, n: 4, gait: 'jog', dir: -1, way: [[1532, 666, 207, 0.05], [1430, 676], [1336, 690]] }, { at: 44.5833, hold: [1336, 690], dir: -1, act: 'fist' }] },
        { id: 'baker', door: 2, does: [{ at: 44.0, n: 8, way: [[1068, 557, 137, 0], [1078, 559, 138, 0.5], [1092, 578, 143, 1], [1122, 628, 160, 1.8], [1210, 668], [1300, 700]] }] },
        { id: 'teacher', door: 3, does: [{ at: 44.3333, n: 7, stairs: 3, way: [[414, 521, 169, 0], [424, 526, 171, 0.5], ['stairs', 3], [476, 776, 218, 4.9], [560, 800]] }] },
        { id: 'woodcutter', door: 4, does: [{ at: 45.1667, n: 7, way: [[1236, 637, 169, 0], [1244, 640, 170, 0.5], [1248, 668, 178, 1], [1244, 730, 200, 1.9]] }] },
        { id: 'mother', door: 1, does: [{ at: 45.0833, n: 7, way: [[548, 577, 144, 0], [556, 578, 146, 0.5], [560, 598, 152, 1], [538, 650, 169, 1.7]] }] },
    ];
    const ADV = { hurry: 2 * 118 / 0.6, run: 2 * 220 / 0.42, jog: 2 * 220 * 0.72 / 0.42 };
    const PATHS = () => CAST.map((C) => {                                                        // each way with its turns, when it starts, who is near
        let end = 0; const does = C.does.map((D0) => {
            const A0 = { ...C, dir: 1, ...D0, does: null }; if (A0.at === 'end') A0.at = end; if (A0.hold) return A0;
            const w = []; for (const q of A0.way) { if (q[0] === 'stairs') { const T = V.foots(q[1]), s0 = w[w.length - 1]; T.forEach(([x, y], i) => w.push([x, y, lerp(s0[2], V.size(y), 0.3 + 0.7 * i / T.length), s0[3] + 0.5 * (i + 1)])); } else w.push([q[0], q[1], q[2] ?? V.size(q[1]), q[3]]); }
            w[0][3] ??= 0; for (let i = 1; i < w.length; i++) if (w[i][3] == null) { const a = w[i - 1], b = w[i]; b[3] = a[3] + Math.hypot(b[0] - a[0], 1.3 * (b[1] - a[1])) / (ADV[A0.gait ?? 'hurry'] * (A0.k ?? 1) * (a[2] + b[2]) / 2380); }
            const last = w[w.length - 1][3]; A0.ph0 = 0; if (A0.by != null) { const d = Math.floor(last * A0.n); A0.at = A0.by - d / 12; A0.ph0 = last - d / A0.n; } end = Math.round((A0.at + Math.ceil(last * A0.n) / 12) * 12) / 12;
            return { ...A0, way: w };
        });
        return does;
    });
    let ways = null; const drawn = new Map();
    function whereabouts(does, t) {                                                              // the drawing of t: phase, place, size, slope
        let A0 = null; for (const d of does) if (t >= d.at - 1e-6) A0 = d; if (!A0) return null; const base = { id: A0.id, A0, dir: A0.dir, z: A0.z };
        if (A0.hold) { const [x, y] = A0.hold; return { ...base, act: A0.act, t, x, y, s: V.size(y) / 1190, slope: 0, bend: 0, tuck: 0 }; }
        const i = Math.round((t - A0.at) * 12), ph = A0.ph0 + i / A0.n, w = A0.way; let j = 1; while (j < w.length - 1 && w[j][3] < ph) j++;
        const a = w[j - 1], b = w[j], u = clamp((ph - a[3]) / (b[3] - a[3])), dx = A0.dir * (b[0] - a[0]), sl = dx > 4 ? (b[1] - a[1]) / dx : 0;
        return { ...base, i: Math.round((ph % 1) * 100) / 100, ph, x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), s: lerp(a[2], b[2], u) / 1190, slope: Math.round(Math.max(-0.2, Math.min(0.2, sl)) * 10) / 10, inside: A0.door != null && ph < (A0.out ?? 0.55), tuck: A0.door == null ? 0 : ph < 0.55 ? 1 : ph < 0.8 ? 0.5 : 0, bend: A0.bend ? Math.round(4 * A0.bend * (1 - io(seg(ph, ...A0.up)))) / 4 : 0, stairs: A0.stairs != null && ph < 0.5 + 0.5 * V.foots(A0.stairs).length + 0.3 };
    }
    // one drawing, kept: the same n drawings of a walk serve the whole way
    const RES = 0.255, BOX = [-640, -1400, 1420, 1490];
    function walker(env, W) {
        const b = BOX, k = env.k * RES, key = [W.id, W.dir, W.act ? 'a' + W.t.toFixed(3) : W.i, W.slope, W.tuck, W.bend, k.toFixed(4)].join(), child = W.id === 'girl'; let S = drawn.get(key);
        if (!S) {
            const c = document.createElement('canvas'), q = c.getContext('2d'), me = child ? Girl : W.id === 'keeper' ? Keeper : Neighbours[W.id]; c.width = Math.ceil(b[2] * k); c.height = Math.ceil(b[3] * k); q.scale(k, k); q.translate(-b[0], -b[1]);
            const face = { smith: 'shut', grandfather: 'smile', baker: 'smile', boy: 'smile', mother: 'smile' }[W.id]; let p, L = OWN(W.dir), k0 = 0;
            if (W.act) { const a = ACTS[W.act](W.t, W); p = { ...a.p, ...a.more, t: W.t }; L = a.L ?? L; k0 = a.gilt ?? 0; }
            else {
                const ph = W.i, sw = 0.05 + 0.1 * Math.sin(ph * TAU * 2 + 0.6), run = W.A0.gait, G = (A1, o) => (run === 'run' ? A1.run(ph, o) : run === 'jog' ? longer(A1.run(ph, o), 0.72) : A1.stroll(ph, { ...o, stride: 118 }));
                const bend = (v, k) => (k ? { ...v, waist: [v.waist[0] - 26 * k, v.waist[1] + 34 * k], neck: [v.neck[0] + 120 * k, v.neck[1] + 150 * k], near: { ...v.near, at: [v.near.at[0] + 70 * k, v.near.at[1] + 120 * k] }, far: { ...v.far, at: [v.far.at[0] + 60 * k, v.far.at[1] + 90 * k] }, head: { ...v.head, rot: 0.02 + 0.16 * k } } : v), down = (v) => ({ ...v, feet: v.feet.map(([x, y, r]) => [x, y + x * W.slope, r]) }), out = (v) => ({ ...v, far: { ...v.far, at: [v.far.at[0] + 56, v.far.at[1] + 84] } });
                if (child) {                                                                    // the lantern stays in one hand: near when she runs right, far (and high) when she runs left
                    p = down(G(Girl.act, {})); const h = p.neck, sg = Math.sin(ph * TAU), free = { at: [h[0] + 70 + 60 * sg, h[1] + 250 - 26 * Math.abs(sg)], s: 1, kind: 'fist', rot: -0.2 }, bob = 12 * Math.sin(ph * TAU * 2);
                    p = W.dir > 0 ? { ...p, near: { at: [h[0] + 190, h[1] + 250 + bob], s: 1, kind: 'palm', hold: TINS(2.2)(sw) }, far: free } : { ...p, near: free, far: { at: [h[0] + 262, h[1] + 150 + bob], s: 1, kind: 'palm', hold: TINS(2.2)(sw) } }; p.head = { ...p.head, mouth: 'pant' };
                } else if (W.id === 'keeper') p = down(out(G(A, { lamp: lampOf(sw) })));
                else { p = down(run ? out(G(A, { lamp: TINS(1.6)(sw) })) : G(A, { lamp: TINS(1.6)(sw) })); p = { ...p, head: { ...p.head, rot: 0.02, look: [1.6, 0.2], brow: -3, mouth: face ?? 'o' }, ...(W.tuck ? { far: { ...p.far, exact: true, at: B(p.far.at, [130, -600], W.tuck) } } : {}) }; p = bend(p, W.bend); }
                p.t = ph;
            }
            const out = k0 > 0 ? atDoor(q, p, OWN(W.dir), L, k0) : me.pose(q, { ...p, L, ...(child ? { shawl: true, glow: 1 } : {}), ...(W.id === 'grandfather' ? { stick: false } : {}) }, 'lit');
            S = { c, out, feet: p.feet }; drawn.set(key, S); if (drawn.size > 170) drawn.delete(drawn.keys().next().value);
        }
        const f = (child && W.dir > 0 ? S.out?.near : S.out?.far) ?? [330, -700]; return { feet: S.feet, at: [W.x + W.dir * W.s * f[0], W.y + W.s * (f[1] + 100)], put(g) { g.save(); g.translate(W.x, W.y); g.scale(W.s * W.dir, W.s); g.drawImage(S.c, b[0], b[1], S.c.width / k, S.c.height / k); g.restore(); } };
    }
    Shots.D1 = (g, t, env) => {
        ways ??= PATHS(); const w = Film.storm(t), t2 = tw(t), sw = (t0, d) => E.out(seg(t2, t0, t0 + d)), open = OPENS.map((o) => sw(o, 0.42)), sh = SHUT.map((o) => sw(o, 0.42)), full = OPENS.reduce((a, o, i) => a + (i ? io(seg(t, o, o + 0.6)) : 1), 0) / 7, lamps = [];
        // close on the first fist, and back, quick and then slow, until the whole square is in
        camera(g, env, 1 + 0.34 * (1 - seg(t, 41.8, 46.2)) ** 5.5, 330, 830, 1.12, () => {
            V.square(g, t, env, { open, shutters: sh, lit: full, wind: w });
            const who = ways.map((d) => whereabouts(d, t2)).filter(Boolean).sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)), todo = [...who];
            const one = (W) => {
                const lx = W.x + W.dir * 300 * W.s, near = W.A0.k ?? 1; if (!W.inside) { gold(g, lx - W.dir * 40 * W.s, W.y, 760 * W.s * (0.6 + 0.4 * near), (0.85 - 0.4 * full) * Film.flick(t, W.y)); shade(g, env, W.x - W.dir * 8 * W.s, W.y, 330 * W.s * near, -W.dir * 300 * W.s * near, 70 * W.s, 0.55); }
                g.save(); if (W.inside) g.clip(V.mouth(W.A0.door, open[W.A0.door])); const N1 = walker(env, W), at = N1.at, cover = W.inside || W.stairs ? () => {} : inSnow(g, { ...W, p: N1 }); const hers = W.id === 'girl' ? 1 - io(seg(t2, 42.7, 43)) : 0; Film.lantern(g, at[0], at[1], (560 + 440 * hers) * W.s, (0.5 + 0.3 * hers) * (1 - W.tuck) * Film.flick(t, W.y)); N1.put(g); cover(); g.restore();
                if ((W.stairs || W.inside) && W.A0.door !== 3) V.railing(g, W.A0.door, open[W.A0.door]);        // (on the long flight she comes down in front of the rail: behind it she had no head)
                Film.lantern(g, at[0], at[1], 460 * W.s, (W.id === 'girl' ? 0.22 : 0.45) * (1 - W.tuck) * Film.flick(t, W.y)); Film.lantern(g, at[0], at[1], 150 * W.s, 0.6 * (1 - W.tuck)); lamps.push([at[0], at[1], 460 * W.s]);
            };
            const upTo = (y) => { while (todo.length && (todo[0].z ?? todo[0].y) < y) one(todo.shift()); };
            upTo(690); V.thing(g, env, 'fir', full); upTo(744); V.thing(g, env, 'well', full); upTo(812); V.thing(g, env, 'sledge', full); upTo(2000);
            hush(g, 170, 690, 760, 0.8 * (1 - io(seg(t, 42.55, 42.95)))); hush(g, 1480, 560, 800, 0.2 * io(seg(t, 42.7, 43)) * (1 - io(seg(t, 43.4, 43.7))));        // first her, then the other
            shaken(g, t); V.powder(g, t, w); Film.plate(g, env, 'village.front', (c) => V.front(c), { box: [-80, -50, 1760, 1000] });
        });
        Film.snow(g, t, env, { wind: w, warm: lamps });
    };
})(window);
