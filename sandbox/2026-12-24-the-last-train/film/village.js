// The village: C2 (31.5–34.5) which door? · C3 (34.5–39) somebody opens · D1 (42–45.75) everybody does.
// The set is set/village.js; C4, between them, is film/doorway.js.
//
// EXPOSURE SHEETS (people on twos; the second is the drawing's)
//
// C2 · the square, shut. Depth, back to front: sky, wood, houses with their smoke, fir, well, sledge, prints, SHE, her halo, powder, fence and eave, snow.
//   31.50  runs in from behind the fence, bent, the lamp ahead of her          «there it is»
//   32.25  the foot that brakes; head up, EYES on the farthest door (note 1)   «one… shut»
//   32.70  the last step; the weight arrives, the lamp swings past her
//   33.00  she has raised the lamp: the doors further left (note 2)            «shut»
//   33.50  the lamp sinks, she pants; eyes right, then the head over her shoulder
//   33.75  the nearest house, behind her: a laugh of light in its shutter      «there are people in there»
//   34.17  sinks a little (anticipation) · 34.25 turns on her heel · 34.42 is already walking to it. Cut on the move.
//
// C3 · the door. Depth: wood and far house, wall, room, leaf, GIRL (inside: only right of the leaf's edge), her lantern on its nail,
//   light on the steps (the girl after it all the while), GIRL (on the sill), SHE, snow over her soles, post, bough, snow.
//   34.50  the last step to the door; the fist goes up                        «please»
//   35.25 · 35.50 · 35.75  three knocks                                       knuckles on Village.KNOCK
//   36.00  the ear to the wood, eyes to the shutters                          «I can hear them»
//   36.42  eyes, then head, back over the shoulder to the wood                «they are still out there»
//   36.75 · 37.00  two more, from the shoulder; the second one stays on the wood, the head sinks
//   37.50  the wood goes away from her fist, which stays in the air           «…»
//   37.75  eyes wide, level: nobody · 37.92 eyes down, then the head: a child  «oh»
//   38.50  the lamp and the head point back to the right, eyes still on her   «there»
//   the girl: 37.5 hand on the edge of the leaf, walking it open · 38.08 lets go, one step on to the sill · 38.33 looks up and up · 39 still
//
// D1 · the square, opening. Doors: 0 (the girl's, her grandfather in his nightcap) is open already; 1 at 42 (the boy shoots out, his mother after him) · 3 at 42.75 (teacher) · 4 at 43.5 (woodcutter) · 2 at 43.9 (baker, no note) ·
//   5 at 44.25 (the smith ducks) · 6 at 45 (the postman unfolds). The keeper and the girl, her lantern in the near hand, are already on their way.
//   Depth: houses with their light, who is far (1, 2, 4, 3 on his stairs), fir, well, KEEPER and GIRL, sledge, 5 and 6, powder, fence, snow.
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
        const T0 = 31.5, yOf = (x) => 742 + Math.max(0, x - 920) * 0.2, STR = 1.15;
        const run = { a: 220 * STR, st: 0.42, reach: 220 }, slow = (a) => ({ a, st: 0.6, reach: a });
        const gait = (t) => (t < 32.25 - 1e-6 ? { ...run, rate: 1.8 } : t < 32.75 - 1e-6 ? { ...slow(lerp(150, 60, seg(t, 32.25, 32.75))), rate: 1.7, ...(t < 32.27 ? { ph: 1.6 } : {}) } : { rate: 0 });
        return { J: journey(T0, 34.5, { x: 1308, y: yOf, dir: -1, ph: 0.15, gait }), STR };
    })();
    function keeperC2(t) {
        const j = C2.J.at(t), pant = Math.sin((t - 32.6) * TAU * 1.9) * (1 - 0.55 * seg(t, 32.7, 34.2)), sw = 0.05 + (t < 32.3 ? 0.09 * Math.sin(j.ph * TAU * 2) : -0.34 * Math.exp(-(t - 32.5) * 2.6) * Math.cos((t - 32.5) * 9) * +(t > 32.4)), lamp = lampOf(sw, Film.flick(t));
        const up = (p) => uphill(p, 0.2), run = up(longer({ ...A.run(j.ph, { lamp }) }, C2.STR)), brake = up({ ...A.walk(j.ph, { lamp, stride: lerp(150, 60, seg(t, 32.25, 32.75)), lean: 0.25 }), near: { at: [30, -700], s: 1, kind: 'fist', rot: -0.2 }, head: { rot: -0.1, look: [1.7, -0.9], mouth: 'pant', brow: -5 } });
        const st = (o) => ({ ...A.stand({ lamp }), waist: [-26, -622 + 5 * pant], neck: [66, -926 + 12 * pant], skirt: { back: -0.52, front: 0.2, len: 512, wind: 1 }, near: { at: [58, -704 + 6 * pant], s: 1, kind: 'flat', rot: -0.1 }, far: { at: [214, -640], s: 1, kind: 'palm', hold: lamp }, ...o });
        const heavy = st({ neck: [92, -900 + 12 * pant], head: { rot: 0.08, look: [1.8, -0.6], mouth: 'pant', brow: -2 }, far: { at: [250, -600], s: 1, kind: 'palm', hold: lamp } });
        const raised = st({ neck: [80, -944 + 8 * pant], head: { rot: -0.1, look: [2, -0.5], mouth: 'pant', brow: -5 }, far: { at: [290, -930], s: -1, kind: 'palm', rot: -0.35, hold: lamp } });
        const sunk = st({ neck: [60, -914 + 9 * pant], head: { rot: 0.1, look: [1.6, 0.9], mouth: 'pant', brow: 0 }, far: { at: [296, -652], s: 1, kind: 'palm', hold: lamp } });
        const side = st({ neck: [40, -930 + 9 * pant], head: { rot: 0.02, look: [-2, 0.2], mouth: 'o', brow: -3 }, far: { at: [286, -628], s: 1, kind: 'palm', hold: lamp } });
        const back = st({ neck: [26, -944 + 5 * pant], head: { rot: -0.04, turn: -1, look: [1.6, -0.6], mouth: 'o', brow: -6 }, far: { at: [272, -618], s: 1, kind: 'palm', hold: lamp } });
        const coil = st({ waist: [-20, -600], neck: [18, -918], head: { rot: 0.04, turn: -1, look: [1.8, -0.4], mouth: 'shut', brow: -2 }, near: { at: [30, -640], s: 1, kind: 'fist' }, far: { at: [214, -566], s: 1, kind: 'palm', hold: lamp } });
        if (t > 34.25 - 1e-6) {                                                                 // she has turned: to the right and up, to the girl's door
            const n = Math.round((t - 34.25) * 12), w = A.walk([0.86, 0.02, 0.16][n], { lamp, stride: 118, lean: [0.35, 0.7, 0.8][n] }), x = j.x + [6, 17, 26.5][n], y = j.y - [1, 4, 6.6][n], s = V.size(y) / 1190;
            const p = { ...w, skirt: { ...w.skirt, back: [-0.1, -0.5, -0.8][n], front: [0.42, 0.2, 0.14][n] }, far: { at: [[212, -584], [268, -628], [304, -668]][n], s: 1, fs: 1, kind: 'palm', hold: lamp }, near: { at: [20, -650], s: 1, kind: 'fist' }, head: { rot: 0, look: [1.6, -0.5], mouth: 'pant', brow: -3 } };
            return { ...j, x, y, s, dir: 1, p: uphill(p, 0.28) };
        }
        const p = track(t, t < 32.25 - 1e-6 ? run : brake, [[32.67, 32.84, heavy, E.out], [32.84, 33.0, raised, E.out], [33.36, 33.56, sunk], [33.5, 33.58, { ...sunk, head: { ...sunk.head, look: [-1.8, 0.3] } }, E.linear], [33.58, 33.67, side, E.linear], [33.67, 33.76, back, E.out], [34.08, 34.17, coil, E.out]]);
        if (t > 33.33) p.far = { ...p.far, fs: io(seg(t, 33.34, 33.58)) };
        p.head = { ...p.head, blink: Math.max(p.head?.blink ?? 0, blinks(t, [32.75, 33.58, 34.17])) };
        return { ...j, p };
    }
    Shots.C2 = (g, t, env) => {
        const w = Film.storm(t), t2 = tw(t), K = keeperC2(t2), fl = Film.flick(t), u = seg(t, 31.5, 34.5);
        camera(g, env, lerp(1.0, 1.035, u), 940, 640, 1.03, () => {
            V.square(g, t, env, { wind: w });
            // somebody laughs in there: the light of the girl's window jumps behind its shutter
            { const H = V.HOUSES[0], W0 = H.win[0], c = H.at(W0.u, W0.h + W0.H * 0.5), k = seg(t, 33.3, 33.7) * (0.55 + 0.45 * Math.abs(Math.sin(tw(t) * 13)) * (0.6 + 0.4 * Math.sin(tw(t) * 31))); P.glow(g, c[0], c[1], 1.5 * H.m, '#ff9a3c', 0.6 * k); P.glow(g, c[0], c[1], 0.5 * H.m, '#ffd48a', 0.6 * k); }
            for (const q of ['fir', 'well', 'sledge']) V.thing(g, env, q);
            for (const q of C2.J.prints) if (q.t <= t2 + 1e-6 && q.t < 32.7) print(g, q.x, q.y + 1, q.s);
            const lx = K.x + K.dir * 262 * K.s, ly = K.y;                                          // where the lamp is, about
            gold(g, lx, ly - 6, 235, 0.95 * fl); Film.lantern(g, lx, ly - 86, 170, 0.5 * fl); for (const q of ['fir', 'well']) litBy(g, env, q, lx, ly - 86, 230, 0.9 * fl);
            shade(g, env, K.x, K.y, 60, -K.dir * 74, 16, 0.7);
            const L = lit(K.dir, { to: [K.dir, 0.05], w: 0.95 });
            const cover = inSnow(g, K), a = actor(g, env, 'C2.keeper', t2, { ...K, res: 1.04 }, (c) => (K.p.far.fs ? she(c, { t: t2, ...K.p, L }) : Keeper.pose(c, { t: t2, ...K.p, L }, 'lit')));
            cover();
            Film.lantern(g, a.lamp[0], a.lamp[1], 60, 0.55 * fl);
            for (const b of [32.5, 33.05, 33.55, 34.05]) breath(g, K.x + K.dir * 88 * K.s, K.y - 1010 * K.s, t - b, K.dir, 0.36, w);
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
        const far = { at: [272, -590 + 3 * br], s: 1, fs: 1, kind: 'palm', hold: lamp }, sk = { back: -0.44, front: 0.17, len: 518, wind: 0.8 };
        const K = (u, o = {}) => { const p = A.knock(u, { at: hit, lamp }); return { ...p, neck: [p.neck[0] + (o.lean ?? 0), p.neck[1] + (o.dip ?? 0) + 3 * br], skirt: sk, far, near: { ...p.near, at: u < 0 ? [p.near.at[0] + 40 * u, p.near.at[1] + 60 * u] : p.near.at, rot: lerp(-0.3, 0.16, clamp(u)) }, head: { rot: o.rot ?? 0, look: o.look ?? [1.5, 0.1], mouth: o.mouth ?? 'shut', brow: o.brow ?? -1, blink: 0, ...(o.turn ? { turn: o.turn } : {}) } }; };
        // the arm between the blows: on the second it is on the wood, then two drawings back
        const blow = (deep) => { let u = 0; for (const k of KNOCKS) { const n = Math.round((t - k) * 12); if (n === 0) u = 1; else if (n === 1) u = 0.5; else if (n === -1 || n === 2) u = Math.max(u === 1 ? 1 : 0, deep ? -0.5 : 0.06); } return u; };
        if (t < 34.75 - 1e-6) {                                                                 // the last step, from the right
            const n = Math.round((t - 34.5) * 12), w = A.walk([0.78, 0.92, 0.02][n], { lamp, stride: 104, lean: [0.55, 0.4, 0.25][n] });
            return { x: C3.x + [51.7, 25.6, 6.9][n], p: { ...w, far, near: { at: B([60, -700], [150, -830], n / 3), s: 1, kind: 'fist', rot: -0.4 }, head: { rot: 0.02, look: [1.6, 0], mouth: 'pant', brow: -3 } } };
        }
        const ready = K(0.06, { mouth: 'pant', brow: -3 }), up = K(-0.35, { mouth: 'shut', lean: -10 });
        const listen = { ...K(0.1, { lean: 66, dip: 22, rot: 0.15, look: [2, 1], brow: 1 }), near: { at: [hit[0] - 74, hit[1] + 210], s: 1, kind: 'fist', rot: -0.5 } };
        const eyes = { ...listen, head: { ...listen.head, look: [-2, 0] } }, over = { ...listen, neck: [40, -946 + 3 * br], head: { rot: -0.03, turn: -1, look: [1.8, 0], mouth: 'o', brow: -4 } };
        const spent = { ...K(1, { lean: 10, dip: 24, rot: 0.2, look: [1.2, 2], brow: 2 }), head: { rot: 0.22, look: [1.2, 2.2], mouth: 'shut', brow: 2, blink: t < 37.42 ? 0.75 : 0.5 } };
        const fist = { ...K(1).near }, air = { ...K(1, { lean: -16, rot: -0.05, look: [1.6, -0.3], brow: -7, mouth: 'o' }), near: fist };
        const eyesDown = { ...air, head: { ...air.head, look: [1.5, 2.4] } }, down = { ...K(1, { lean: 22, dip: 18, rot: 0.2, look: [1.5, 2.2], brow: -5, mouth: 'o' }), near: { at: [hit[0] - 36, hit[1] + 74], s: 1, kind: 'fist', rot: -0.1 } };
        const soft = { ...down, neck: [78, -926 + 4 * br], near: { at: [118, -730 + 3 * br], s: 1, kind: 'hang', rot: 0.1 }, head: { rot: 0.21, look: [1.5, 2.2], mouth: 'shut', brow: -4 } };
        const point = { ...soft, neck: [52, -938 + 4 * br], near: { at: [-330, -700 + 3 * br], s: -1, kind: 'flat', rot: -0.25 }, head: { rot: 0.15, look: [1.6, 2.2], mouth: 'o', brow: -7 } };
        let p;
        if (t < 35.92 - 1e-6) { const u = blow(false); p = t < 35.09 ? track(t, ready, [[34.92, 35.08, up, E.out]]) : t < 35.25 - 1e-6 ? up : K(u, { lean: 6 * u, mouth: 'shut', rot: 0.02 * u }); }
        else if (t < 36.6) p = track(t, K(0.06), [[35.92, 36.09, listen, E.out], [36.34, 36.42, eyes, E.linear], [36.42, 36.5, over, E.out]]);
        else if (t < 37.09 - 1e-6) { const u = blow(true); p = K(u, { lean: u > 0.9 ? 22 : -8, dip: u > 0.9 ? 6 : 0, rot: 0.05 * u, look: [1.6, 0.1], brow: 2, mouth: 'shut' }); }
        else p = track(t, K(1, { lean: 22, dip: 6, rot: 0.05, look: [1.6, 0.1], brow: 2 }), [[37.09, 37.34, spent], [37.55, 37.67, air, E.out], [37.84, 37.92, eyesDown, E.linear], [37.92, 38.17, down], [38.17, 38.5, soft], [38.5, 38.75, point]]);
        p.head = { ...p.head, blink: Math.max(p.head.blink ?? 0, blinks(t, [36.17, 38.34])) };
        return { x: C3.x, p };
    }
    // the girl: her hand on the leaf, then the sill. Figure units of the shared floor; she is inside while the clip says so
    function girlC3(t) {
        const o = C3.open(t), [fx] = V.leafEdge(o), step = io(seg(t, 38.08, 38.33)), inside = step < 0.5, x = lerp(lerp(700, 664, E.out(seg(t, 37.5, 38.08))), 668, step), y = lerp(738, 772, step), s = C3.s * lerp(0.92, 1, step), G = Girl.act, br = Math.sin(t * TAU * 0.7 + 1);
        const hand = Girl.reach([(fx + 4 - x) / s, (530 - y) / s]), let_go = io(seg(t, 38.0, 38.25)), S = G.stand();
        const back = -Math.sin(Math.PI * seg(t, 37.5, 38.08)) * 26, wk = seg(t, 37.5, 38.08) * 2, stepUp = Math.sin(Math.PI * seg(t, 38.08, 38.33));
        const near = B({ at: [hand[0] - 40, hand[1]], s: hand[0] < 60 ? -1 : 1, kind: 'fist', rot: hand[0] < 0 ? Math.PI : 0, abs: 1 }, { ...S.near, at: [-96, -400 + 2 * br] }, let_go);
        const look = track(t, { v: [1.2, -0.6], up: 0.25 }, [[37.92, 38.0, { v: [1.6, -1.8], up: 0.35 }, E.linear], [38.08, 38.42, { v: [1.6, -2], up: 0.95 }], [38.84, 38.92, { v: [1.9, -1.9], up: 0.95 }, E.linear]]);
        const p = { ...S, neck: [30 + back, -816 + 3 * br], feet: [[-70 + 30 * stepUp, -26 * Math.abs(Math.sin(Math.PI * wk)) * (1 - step), 0], [66 + 20 * stepUp, -70 * stepUp, -0.15 * stepUp]], near, far: { ...S.far, at: [98, -444 + 2 * br] }, room: true, head: { rot: -0.03, look: look.v, up: look.up, mouth: t < 38.2 || t > 38.8 ? 'shut' : 'o', brow: lerp(0, -4, seg(t, 37.9, 38.2)), blink: blinks(t, [38.09, 38.67]) } };
        return { x, y, s, inside, fx, p };
    }
    Shots.C3 = (g, t, env) => {
        const w = Film.storm(t), t2 = tw(t), o = C3.open(t2), fl = Film.flick(t), K = keeperC3(t2), Gk = t > 37.5 ? girlC3(t2) : null, S = C3.s, hot = io(seg(t2, 37.55, 38.2)), BOX = { box: [-80, -50, 1760, 1000], res: 1.04 };
        const PL = (key, fn) => Film.plate(g, env, 'c3.' + key, fn, BOX);
        camera(g, env, lerp(1.0, 1.045, seg(t, 34.5, 39)), 790, 440, 1.04, () => {
            PL('back', (c) => V.doorBack(c)); V.bigDoor(g, o, fl);
            const lx = K.x - 322 * S, ly = C3.y - 414 * S, kk = 1 - 0.5 * hot;                     // her lamp, before the door: on the planks, the post, the steps
            const lampOnWood = () => { Film.lantern(g, lx - 14, ly, 300, 1.05 * fl * kk); Film.lantern(g, lx - 30, ly + 30, 120, 0.7 * fl * kk); gold(g, lx + 30, C3.y - 6, 330, 0.8 * fl * kk); };
            const girl = () => { const L = lit(1, { to: [0.95, -0.35], w: 0.75, cool: 0.35 }); actor(g, env, 'C3.girl', t2, { ...Gk, box: [-420, -900, 900, 960], res: 1.04 }, (c) => Girl.pose(c, { t: t2, ...Gk.p, L }, 'lit')); };
            const inRoom = () => { g.save(); g.beginPath(); g.rect(Gk.fx - 13, V.DOOR.y0, V.DOOR.x1 - Gk.fx + 13, V.DOOR.y1 - V.DOOR.y0); g.clip(); shade(g, env, Gk.x, Gk.y, 80, 20, 14, 0.5); girl(); g.restore(); };
            lampOnWood(); V.tin3(g, 0, { swing: 0.03 * w * Math.sin(t * 2.6) }); V.bigLight(g, o, fl); for (const k of KNOCKS) V.knockDust(g, t - k);
            if (Gk?.inside) inRoom(); else if (Gk) { shade(g, env, Gk.x + 4, Gk.y, 190, 30, 60, 0.4); girl(); }
            // her: lit by her own lamp, then by the whole room
            shade(g, env, K.x + 10, C3.y, 190, 170 + 90 * hot, 34, 0.62);
            const L = lit(-1, { to: [-0.75, 0.55], w: 0.85, cool: 1 }), LD = lit(-1, { to: B([-0.8, 0.7], [-1, 0.1], io(seg(t2, 37.7, 38.25))), w: 1.45, cool: 0.8 });
            const cover = inSnow(g, { ...K, y: C3.y, s: S, dir: -1 }), a = actor(g, env, 'C3.keeper', t2, { x: K.x, y: C3.y, s: S, dir: -1, res: 1.04 }, (c) => atDoor(c, { t: t2, ...K.p }, L, LD, hot));
            cover(); Film.lantern(g, a.lamp[0], a.lamp[1], 120, 0.42 * fl);
            for (const [b, d] of [[34.6, 1], [35.95, 1], [36.55, -1], [37.2, 1], [37.75, 1], [38.65, 1]]) breath(g, K.x - d * 104 * S, C3.y - 1006 * S, t - b, -d, 1, w * 0.5);
            PL('front', (c) => V.doorFront(c)); V.bough(g, t, w); K.lamp = a.lamp;
        });
        Film.snow(g, t, env, { wind: w * 0.8, n: 260, seed: 'c3', warm: [[K.lamp[0], K.lamp[1], 210]], avoid: [[K.x - 40, 330, 110, 150], [700, 470, 90, 130], [630, 460, 150, 320]] });
    };

    // =============================================================================================
    // D1 · everybody opens
    // =============================================================================================
    // Who comes out, by the ground they walk on: way = [x, y, size of 1.75 m there, turns of the walk there (or none: by the length of the stride)].
    // n: drawings a turn, so a walk is n drawings and no more; out: the turn at which they are through the door; at: when they start.
    const TINS = (k) => (sw) => (c) => { c.save(); c.rotate(sw); c.scale(k, k); Tin.draw(c, 1, 1); c.restore(); };
    const CAST = [
        { id: 'girl', at: 41.0, n: 6, gait: 'run', way: [[850, 742], [960, 776], [1080, 822], [1300, 850], [1900, 880]], k: 0.575 },
        { id: 'keeper', at: 41.0, n: 8, gait: 'jog', way: [[748, 730], [880, 752], [1070, 826], [1300, 858], [1900, 890]] },
        { id: 'mother', door: 1, at: 42.7, n: 7, way: [[548, 577, 144, 0], [556, 578, 146, 0.5], [562, 598, 152, 1], [538, 650, 169, 1.7], [541, 706, 192, 2.4], [606, 742], [820, 754], [1300, 790]] },
        { id: 'boy', door: 1, at: 42.1, n: 6, gait: 'run', way: [[548, 577, 144, 0], [558, 582, 146, 0.5], [530, 650, 169, 1.1], [546, 736, 203, 1.8], [690, 776], [900, 800], [1080, 830], [1700, 870]], k: 0.66 },
        { id: 'teacher', door: 3, at: 42.87, n: 7, stairs: 3, way: [[414, 521, 169, 0], [424, 526, 171, 0.5], ['stairs', 3], [476, 776, 218, 4.9], [560, 800], [900, 838]] },
        { id: 'woodcutter', door: 4, at: 43.62, n: 7, way: [[1262, 637, 169, 0], [1270, 640, 170, 0.5], [1266, 668, 178, 1], [1262, 730, 200, 1.9], [1290, 800, 226, 2.9], [1500, 850]] },
        { id: 'baker', door: 2, at: 44.02, n: 8, way: [[868, 557, 137, 0], [877, 559, 138, 0.5], [884, 578, 143, 1], [912, 628, 160, 1.8], [1000, 668], [1300, 700]] },
        { id: 'smith', bend: 0.75, up: [0.45, 1.1], door: 5, at: 44.37, n: 8, way: [[106, 761, 217, 0], [122, 764, 219, 0.5], [134, 804, 230, 1], [170, 850, 246, 1.7], [700, 876]] },
        { id: 'grandfather', door: 0, at: 42.3, n: 10, stairs: 0, way: [[1024, 563, 147, 0], [1034, 565, 148, 0.5], ['stairs', 0], [1000, 640, 164, 2.4], [1010, 676, 178, 3.1], [1300, 700]] },
        { id: 'postman', bend: 0.75, up: [0.35, 1.0], out: 0, door: 6, at: 45.17, n: 7, stairs: 6, way: [[1478, 665, 207, 0], [1488, 668, 208, 0.5], ['stairs', 6], [1500, 880, 258, 4]] },
    ];
    const OPENS = [41.5, 42, 43.9, 42.75, 43.5, 44.25, 45], SHUT = [42.4, 42.55, 44.6, 43.2, 44.1, 44.95, 45.4];
    const ADV = { hurry: 2 * 118 / 0.6, run: 2 * 220 / 0.42, jog: 2 * 220 * 0.72 / 0.42 };
    const PATHS = () => CAST.map((A0) => {                                                       // each way with its turns, and who is near
        const w = []; for (const q of A0.way) { if (q[0] === 'stairs') { const T = V.foots(q[1]), s0 = w[w.length - 1]; T.forEach(([x, y], i) => w.push([x, y, lerp(s0[2], V.size(y), 0.3 + 0.7 * i / T.length), s0[3] + 0.5 * (i + 1)])); } else w.push([q[0], q[1], q[2] ?? V.size(q[1]), q[3]]); }
        w[0][3] ??= 0; for (let i = 1; i < w.length; i++) if (w[i][3] == null) { const a = w[i - 1], b = w[i]; b[3] = a[3] + Math.hypot(b[0] - a[0], 1.3 * (b[1] - a[1])) / (ADV[A0.gait ?? 'hurry'] * (A0.k ?? 1) * (a[2] + b[2]) / 2380); }
        return { ...A0, way: w };
    });
    let ways = null; const drawn = new Map();
    function whereabouts(A0, t) {                                                                // the drawing of t: phase, place, size, slope
        const i = Math.round((t - A0.at) * 12); if (i < 0) return null; const ph = i / A0.n, w = A0.way; let j = 1; while (j < w.length - 1 && w[j][3] < ph) j++;
        const a = w[j - 1], b = w[j], u = clamp((ph - a[3]) / (b[3] - a[3])), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), sl = b[0] > a[0] + 4 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
        return { id: A0.id, i: i % A0.n, n: A0.n, ph, x, y, s: lerp(a[2], b[2], u) / 1190, slope: Math.round(Math.max(-0.2, Math.min(0.2, sl)) * 10) / 10, A0, inside: A0.door != null && ph < (A0.out ?? 0.55), tuck: A0.door == null ? 0 : ph < 0.55 ? 1 : ph < 0.8 ? 0.5 : 0, bend: A0.bend ? Math.round(4 * A0.bend * (1 - io(seg(ph, ...A0.up)))) / 4 : 0, stairs: A0.stairs != null && ph < 0.5 + 0.5 * V.foots(A0.stairs).length + 0.3, dir: 1 };
    }
    // one drawing of a walk, kept: the same n drawings serve the whole way
    const RES = 0.235, BOX = [-640, -1360, 1420, 1450];
    function walker(env, W) {
        const b = BOX, k = env.k * RES, key = [W.id, W.i, W.slope, W.tuck, W.bend, k.toFixed(4)].join(); let S = drawn.get(key);
        if (!S) {
            const c = document.createElement('canvas'), q = c.getContext('2d'), ph = W.i / W.n, sw = 0.05 + 0.1 * Math.sin(ph * TAU * 2 + 0.6), me = root.Neighbours?.[W.id]; c.width = Math.ceil(b[2] * k); c.height = Math.ceil(b[3] * k); q.scale(k, k); q.translate(-b[0], -b[1]);
            const L = lit(1, { to: [1, 0.05], w: 0.95, cool: 0.7 }), run = W.A0.gait, G = (A1, o) => (run === 'run' ? A1.run(ph, o) : run === 'jog' ? longer(A1.run(ph, o), 0.72) : A1.stroll(ph, { ...o, stride: 118 }));
            let p, out; const bend = (v, k) => (k ? { ...v, waist: [v.waist[0] - 26 * k, v.waist[1] + 34 * k], neck: [v.neck[0] + 120 * k, v.neck[1] + 150 * k], near: { ...v.near, at: [v.near.at[0] + 70 * k, v.near.at[1] + 120 * k] }, far: { ...v.far, at: [v.far.at[0] + 60 * k, v.far.at[1] + 90 * k] }, head: { ...v.head, rot: 0.02 + 0.16 * k } } : v), down = (v) => ({ ...v, feet: v.feet.map(([x, y, r]) => [x, y + x * W.slope, r]) }), face = { smith: 'shut', grandfather: 'smile', baker: 'smile', boy: 'smile', mother: 'smile' }[W.id];
            if (W.id === 'girl') { p = down(G(Girl.act, {})); { const h = p.neck, sg = Math.sin(ph * TAU); p = { ...p, near: { at: [h[0] + 190, h[1] + 250 + 12 * Math.sin(ph * TAU * 2)], s: 1, kind: 'palm', hold: TINS(2.2)(sw) }, far: { at: [h[0] + 70 + 60 * sg, h[1] + 250 - 26 * Math.abs(sg)], s: 1, kind: 'fist', rot: -0.2 } }; } out = Girl.pose(q, { t: ph, ...p, L, shawl: true, glow: 1, head: { ...p.head, mouth: 'pant' } }, 'lit'); }
            else if (W.id === 'keeper') { p = down(G(A, { lamp: lampOf(sw) })); out = Keeper.pose(q, { t: ph, ...p, L }, 'lit'); }
            else { p = down(G(A, { lamp: TINS(1.6)(sw) })); p = { ...p, L, t: ph, head: { ...p.head, rot: 0.02, look: [1.6, 0.2], brow: -3, mouth: face ?? 'o' }, ...(W.tuck ? { far: { ...p.far, exact: true, at: B(p.far.at, [130, -600], W.tuck) } } : {}) }; p = bend(p, W.bend); out = (me ?? Keeper).pose(q, p, 'lit'); }
            S = { c, out, feet: p.feet }; drawn.set(key, S); if (drawn.size > 160) drawn.delete(drawn.keys().next().value);
        }
        const f = (W.id === 'girl' ? S.out?.near : S.out?.far) ?? [330, -700]; return { feet: S.feet, at: [W.x + W.s * f[0], W.y + W.s * (f[1] + 100)], put(g) { g.save(); g.translate(W.x, W.y); g.scale(W.s, W.s); g.drawImage(S.c, b[0], b[1], S.c.width / k, S.c.height / k); g.restore(); } };
    }
    Shots.D1 = (g, t, env) => {
        ways ??= PATHS(); const w = Film.storm(t), t2 = tw(t), sw = (t0, d) => E.out(seg(t2, t0, t0 + d)), open = OPENS.map((o) => sw(o, 0.42)), sh = SHUT.map((o) => sw(o, 0.42)), full = OPENS.reduce((a, o, i) => a + (i ? io(seg(t, o, o + 0.6)) : 1), 0) / 7, lamps = [];
        camera(g, env, lerp(1.035, 1.0, io(seg(t, 41.4, 46.4))), 940, 640, 1.035, () => {
            V.square(g, t, env, { open, shutters: sh, lit: full, wind: w });
            const who = ways.map((A0) => whereabouts(A0, t2)).filter(Boolean).sort((a, b) => a.y - b.y), todo = [...who];
            const one = (W) => {
                const lx = W.x + 300 * W.s, near = W.A0.k ?? 1; if (!W.inside) { gold(g, lx - 40 * W.s, W.y, 760 * W.s * (0.6 + 0.4 * near), (0.85 - 0.4 * full) * Film.flick(t, W.y)); shade(g, env, W.x - 8 * W.s, W.y, 330 * W.s * near, -300 * W.s * near, 70 * W.s, 0.55); }
                g.save(); if (W.inside) g.clip(V.mouth(W.A0.door, open[W.A0.door])); const N1 = walker(env, W), at = N1.at, cover = W.inside || W.stairs ? () => {} : inSnow(g, { ...W, p: N1 }); N1.put(g); cover(); g.restore();
                if (W.stairs || W.inside) V.railing(g, W.A0.door, open[W.A0.door]);
                Film.lantern(g, at[0], at[1], 560 * W.s, 0.85 * (1 - W.tuck) * Film.flick(t, W.y)); Film.lantern(g, at[0], at[1], 150 * W.s, 0.6 * (1 - W.tuck)); lamps.push([at[0], at[1], 460 * W.s]);
            };
            const upTo = (y) => { while (todo.length && todo[0].y < y) one(todo.shift()); };
            upTo(690); V.thing(g, env, 'fir', full); upTo(744); V.thing(g, env, 'well', full); upTo(812); V.thing(g, env, 'sledge', full); upTo(2000);
            V.powder(g, t, w); Film.plate(g, env, 'village.front', (c) => V.front(c), { box: [-80, -50, 1760, 1000] });
        });
        Film.snow(g, t, env, { wind: w, warm: lamps });
    };
})(window);
