// Section b1 · the race, in the art-deco airbrush: B01 B02 B03 B05 B06 B09 B10 B16 B25 B28 B34 B35 B41 B42.
//
// All of them are shot in the one real place: Stadium (metres), one lens for everything (World.look), the dogs on the body of the rig
// (World.hound) with their muzzles on, the hare and the motor of rig/props.js on their rail. `race` puts a frame together in the order of
// its depths; each shot says its lens, its sheet of times and its order at its head.
//
// The people are what a dog sees of them: a dark mass of hats and turned-up collars with the light behind it (`hats`, `mass`), or a hem, a
// spat, a cane, a glove close to the lens. Never a lit coat, never a face.
//
// How fast: a stride a beat, 1180 of her units (4.85 m) a stride, 12.5 m/s; the ground goes under her by exactly that and the feet of
// Run.pose stand still on it. Everything is worked out from the shot's second: nothing is kept between frames.
//
// B42 → C01, one drawing in two paints:   Film.shared.leap(g, env, 'deco' | 'cel', q, o)
//   the picture both shots meet in: the lens, the hare bent on its broken arm, her on top of it, the rail and the stand behind. q: seconds of the blow
//   (slow time, not the film's); left out, it is the last drawing of B42, which is what C01 begins with. The same lines in both paints, pixel on pixel:
//   a burning edge may run between the two. It lays no paper and no film grain: the caller lays its own. For the other seconds and what may be changed (o)
//   see the end of B42. Film.shared.leapCam() is its lens, leapEnd that last q, leapHer(q) her pose and place, leapHare(q) the hare's. Load with --with b1.
//
// HER ANSWER, for whoever shows it again:   Film.shared.looks(g, env, b, t, o)
//   she runs, close, the lens before her on his side of the sand: her eyes come to us, the near ear goes up, holds, both go flat and she runs out of the frame at the left. One picture, whole frame, paper included.
//   b: beats since this picture began (0 … 2 as in B05) · t: film second (sh.t) · o, all of it optional:
//   { sky: { disc: 'gold' | 'white' | 'red' | [dark, middle, light], az: −132, el: 9, r: 13 } (Stadium.sky's; az −132 is behind her head), weather: 'rain' | 'dust', much: 1, tired: 0 … 1 (the ear later, lower, longer in coming),
//     at: 0.2 the beat the ear starts, hold: 1.12 beats it stands, leave: 1.35 the beat she begins to draw away (null: she stays in the frame), u0: 0.35 where in her stride she is at b 0, mm: 62, alone: 1 no rivals behind her,
//     race: { lamps: [more light on the place and on her], behind(G, disc): painted on the sky before the place (the hands and the rim of a clock on the disc: disc is { x, y, r } on the stage), over(G, ctx), place } }  → { cam }
(() => {
    const D = Deco, { clamp, smooth, lerp, rgba } = D, TAU = Math.PI * 2;
    const kept = new Map(), once = (key, fn) => { if (!kept.has(key)) kept.set(key, fn()); return kept.get(key); };
    const lit = (g, fn, mode = 'screen', a = 1) => { g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= a; fn(); g.restore(); };
    const fract = (x) => x - Math.floor(x), ease = (a, b, x) => smooth(a, b, x);
    const hit = (b, at = 0, d = 5) => (b < at ? 0 : Math.exp(-(b - at) * d)); // 1 on that beat, then dies
    const paper = (g, env) => { const c = once('paper', () => Store.get(`b1-paper-${Math.round(env.k * 1000)}`, () => D.paper(Cast.air))); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setTransform(env.k, 0, 0, env.k, 0, 0); g.drawImage(c, 0, 0, 1600, 900); g.restore(); };
    const flash = (g, a, c = '#fff8e4') => { if (a <= 0.004) return; g.save(); g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(-400, -400, 2400, 1700); g.restore(); };

    const COAT = { 2: 'black', 3: 'brindle', 4: 'blue' };   // the rivals; she has her own

    // ==== the race in the real place ============================================================================
    const W = World, BT = 154 / 60, STEP = 1180, VEL = Stadium.PACE * BT, DYE = { 2: '#1f5fae', 3: '#efe6d2', 4: '#1f8a5c' }, SHUT = 1 / 48;   // a beat's worth, units a stride, m/s, the rivals' jackets, how long the shutter is open
    const JACKET = { 1: '#c8202c', ...DYE }, P3 = Stadium.P, R3 = (n, s = 0) => fract(Math.sin(n * 127.1 + s * 311.7 + 74.7) * 43758.5453);
    const aim = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; };
    // a lens that shakes with the blows of the ground: metres, the faster the nearer
    const rumble = (t, k = 1) => [0.006 * k * Math.sin(t * 61) + 0.004 * k * Math.sin(t * 97 + 1), 0.008 * k * Math.sin(t * 73 + 2) + 0.004 * k * Math.sin(t * 113)];
    // dog n of a race: where, at which moment of her stride; the pose is Run.pose's unless one is given
    const runner = (n, s, lane, u, o = {}) => ({ n, s, lane, u, p: Stadium.track(s, lane), P: Run.pose(u, o.stride ?? STEP, o.pose), ...o });
    const bodyOf = (d) => W.body(d.P, d.p), dress = (n, d) => ({ style: 'deco', jacket: 1, number: n, coat: COAT[n], cap: !COAT[n], dye: DYE[n], ...(d?.u !== undefined && d.upright !== 0 ? { numeral: upright(n, d.u, d.skew ?? 0) } : {}) });
    // The figure on a jacket at full gallop. The cloth is dragged and gathered under it each stride, and a «1» that goes with it becomes a stroke of lightning. So the figure is drawn on the cloth beforehand as much awry as the cloth will pull it straight:
    // she is looked at once from her side, small, at that moment of the stride; from where the cloth of the figure's place has gone (rest → now, one matrix) comes the matrix that stands it up on her flank again. 24 moments a stride. It leans with her back, but by a third of it only: what the eye takes for a «1» is upright.
    // skew: for a lens before her shoulder (`looks`), from where the round of the ribs bends the figure and carries its foot forward: it leans the other way by so much, a little smaller and higher, clear of the belly
    const upright = (n, u, skew) => { const q = Math.round(fract(u) * 24) % 24; return once('fig' + n + '/' + q + '/' + skew, () => {
        const T = pull(q / 24), f = (g) => { if (T) g.transform(...T); if (skew) g.transform(0.85, 0, skew * 0.85, 0.85, 0, -12); Deco.numeral(g, n); }; Object.defineProperty(f, 'name', { value: `upright${q}/${skew}` }); return f; }); };
    const pull = (u) => once('pull' + u, () => {
        const nm = Rig.marks().num, cam = View.flat({ k: 1.6, at: [205, 100, 0], x: 400, y: 300 }), b = Rig.shoot(Run.pose(u, STEP, { muzzle: true }), cam, { jacket: 1, number: 1, numeral: () => {}, res: 1, fine: 1 }); if (!b) return null;
        const fit = (rx, ry) => { let S = 0, X = 0, Y = 0, U = 0, V = 0, xx = 0, xy = 0, yy = 0, ux = 0, uy = 0, vx = 0, vy = 0; for (let j = 0, i = 0; j < b.h; j++) for (let k = 0; k < b.w; k++, i++) { if (b.JAC[i] < 0.9 || b.RZ[i] < 0) continue; const x = b.RX[i] - nm.x, y = b.RY[i] - nm.y; if (Math.abs(x) > rx || Math.abs(y) > ry) continue; S++; X += x; Y += y; U += k; V += j; xx += x * x; xy += x * y; yy += y * y; ux += k * x; uy += k * y; vx += j * x; vy += j * y; }
            if (S < 40) return null; X /= S; Y /= S; U /= S; V /= S; const a = xx / S - X * X, c = xy / S - X * Y, d = yy / S - Y * Y, D = a * d - c * c; if (D < 1) return null; const s = (p, q, P) => { const e = p / S - P * X, h = q / S - P * Y; return [(e * d - h * c) / D / b.s, (h * a - e * c) / D / b.s]; }; return [s(ux, uy, U), s(vx, vy, V)]; };   // [[x of x, x of y], [y of x, y of y]] of the cloth now, by its rest
        const A = fit(11, 19), B = fit(30, 26); if (!A || !B) return null; const th = 0.35 * Math.atan2(B[1][0], B[0][0]), D = A[0][0] * A[1][1] - A[0][1] * A[1][0]; if (D < 0.2) return null; const k = Math.min(1.05, Math.max(0.8, Math.sqrt(D))), c = Math.cos(th) * k, s = Math.sin(th) * k;
        const I = [[A[1][1] / D, -A[0][1] / D], [-A[1][0] / D, A[0][0] / D]], M = [[I[0][0] * c + I[0][1] * s, -I[0][0] * s + I[0][1] * c], [I[1][0] * c + I[1][1] * s, -I[1][0] * s + I[1][1] * c]], g = 0.9, N = [1 + (M[0][0] - 1) * g, M[1][0] * g, M[0][1] * g, 1 + (M[1][1] - 1) * g], far = Math.max(Math.abs(N[0]) * 12 + Math.abs(N[2]) * 20, Math.abs(N[1]) * 12 + Math.abs(N[3]) * 20), e = Math.min(1, 25 / far); return [...N.map((v) => v * e), 0, 0];
    });
    // The hare at s, u leaps done. → { things, H (its layer), at, spots }. dogs: what its flank mirrors
    function lure(env, cam, S, h, o = {}) {
        const pl = h.p ?? Stadium.track(h.s, Stadium.HARE), on = Props.onRail(pl), H0 = { run: h.u ?? 0, roll: h.s, bend: h.bend, snap: h.snap, high: h.high, reach: h.reach, lod: h.lod, only: h.only, rock: h.rock }, things = W.put(Props.hare(H0), on), c = Math.cos(pl.turn), s = Math.sin(pl.turn), sky = o.sky ?? {};
        const H = W.shoot(things, cam, { style: 'deco', res: env.k, lamps: S.lamps, sky: S.sky, ...(h.fine ? { fine: h.fine } : {}), mats: Props.mats('deco', cam, { hot: h.hot, world: { run: [c, s], disc: { dir: aim(sky.az ?? 24, sky.el ?? 11), r: 0.25 }, tall: h.tall, ...(o.dogs?.length ? { dogs: Props.shapes(o.dogs.map((d) => ({ P: d.P, place: d.p, coat: COAT[d.n], jacket: JACKET[d.n] })), h.near ?? 2) } : {}) } }) });
        const T = W.tf(on), SP = Props.hareSpots(H0), at = (p) => W.app(T, p); return { things, H, p: pl, at, spots: SP, far: cam.at(pl.x, pl.y + 0.8, pl.z)[2] };
    }
    // One layer set into another by depth, so that the shutter and the shadows take them as one place
    function join(L, H) {
        if (!H) return L; const A = L.c.getContext('2d', { willReadFrequently: true }), im = A.getImageData(0, 0, L.w, L.h), O = im.data, Q = H.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, H.w, H.h).data, dx = Math.round((H.box[0] - L.box[0]) * L.res), dy = Math.round((H.box[1] - L.box[1]) * L.res);
        for (let y = Math.max(0, -dy); y < H.h && y + dy < L.h; y++) for (let x = Math.max(0, -dx); x < H.w && x + dx < L.w; x++) { const i = y * H.w + x, a = Q[i * 4 + 3] / 255; if (!a) continue; const j = (y + dy) * L.w + x + dx, e = j * 4; if (O[e + 3] > 8 && L.D[j] < H.D[i]) continue; const b = O[e + 3] / 255 * (1 - a), n = a + b; for (let k = 0; k < 3; k++) O[e + k] = (Q[i * 4 + k] * a + O[e + k] * b) / n; O[e + 3] = n * 255; if (a > 0.5) L.D[j] = H.D[i]; L.A[j] = Math.max(L.A[j], H.A[i]); }
        A.putImageData(im, 0, 0); return L;
    }
    // What stands under the roof goes down into the dark: between the heights y1 and y0 (metres) a layer turns to colour c
    function dusk(H, cam, y0, y1, c, k = 1) {
        if (!H) return H; const A = H.c.getContext('2d', { willReadFrequently: true }), im = A.getImageData(0, 0, H.w, H.h), O = im.data, R = cam.R; for (let y = 0, i = 0; y < H.h; y++) for (let x = 0; x < H.w; x++, i++) { if (!O[i * 4 + 3]) continue; const z = H.D[i], a = (H.box[0] + (x + 0.5) / H.res - cam.X) / cam.f * z, b = -(H.box[1] + (y + 0.5) / H.res - cam.Y) / cam.f * z, h = cam.E[1] + R[1] * a + R[4] * b - R[7] * z, v = k * smooth(y1, y0, h + 0.05 * (D.hash(x, y, 5) - 0.5)); if (v > 0) for (let q = 0; q < 3; q++) O[i * 4 + q] = lerp(O[i * 4 + q], c[q], v); }
        A.putImageData(im, 0, 0); return H;
    }
    // Every dog of a race wears the wire muzzle. The motor under the rail is the one of B41 wherever the lens sees it.
    // A frame: sky · the place (without its own clods: grains() throws ours, drawn with the shutter) · shadows · hare and dogs from the farthest to the nearest · light in the air · grain of the paper.
    //   o: { cam, later (the lens 1/48 s on: what goes by is drawn out), t, dogs, hare, sky, place: more for Stadium.place, hold: key of a lens that stands still,
    //        set: [(S, L) → a layer] what else belongs to the place, fine: 1 one look a pixel, lamps: more light, on the place and on the dogs, extra: [{ far, put(g) }] things of the shot set in by their depth, shade 0 … 1, behind(g, disc) on the sky before the place, under(g, ctx) before the dogs, over(g, ctx) before the paper }
    function race(g, env, o) {
        const { cam, t } = o, dogs = (o.dogs ?? []).map((d) => (d.P.muzzle === undefined ? { ...d, P: { ...d.P, muzzle: true } } : d)), M = Stadium.MOTOR, mot = !o.hold && Math.hypot(...M.map((v, i) => v - cam.E[i])) < 24 && Stadium.sees(cam, M, 1.2), S = Stadium.place({ cam, res: env.k, t, beats: Song.beats(t), pack: dogs[0]?.s, kick: [], ...o.place, ...(mot ? { without: [...(o.place?.without ?? []), 'motor'] } : {}) }); if (o.lamps) S.lamps.push(...o.lamps); const disc = Stadium.sky(g, cam, t, o.sky); o.behind?.(g, disc);
        let L = o.hold ? Stadium.hold(o.hold, env, S) : Stadium.shoot(S, { fine: o.fine ?? 1 }); if (mot) L = join(L, W.shoot(W.put(Props.motor(), { x: M[0], y: M[1], z: M[2] }), cam, { style: 'deco', res: env.k, lamps: S.lamps, sky: S.sky, mats: Props.mats('deco', cam) })); for (const f of o.set ?? []) L = join(L, f(S, L)); if (o.later) L = Stadium.rush(L, o.later, { most: o.most ?? 90, n: o.n ?? 13 }); L.put(g); const ctx = { S, L, cam, t };
        const hare = ctx.hare = o.hare ? lure(env, cam, S, o.hare, { dogs: o.hare.mirror === 0 ? [] : dogs, sky: o.sky }) : null; if (hare?.H) W.veil(hare.H, [L]);
        const casts = [...dogs.filter((d) => d.shade !== 0).flatMap(bodyOf), ...(hare && o.hare.shade !== 0 ? hare.things : []), ...(o.casts ?? [])]; if (casts.length) Stadium.shade(g, S, L, casts, o.shade ?? 0.86); o.under?.(g, ctx);
        const list = [...dogs.map((d) => ({ far: d.far ?? cam.at(...W.from(d.p, [205, 100, 0]))[2], put: (G) => { const q = { res: env.k, lamps: S.lamps, sky: S.sky, behind: [L], ...dress(d.n, d), ...d.paint }; if (d.after) { const h = W.hound(null, cam, d.p, d.P, q); if (h) d.after(G, h, ctx); } else W.hound(G, cam, d.p, d.P, q); } })), ...(hare?.H ? [{ far: hare.far, put: (G) => hare.H.put(G) }] : []), ...(o.extra?.(ctx) ?? [])].sort((a, b) => b.far - a.far);
        for (const q of list) q.put(g, ctx); Stadium.halos(g, S, [L, hare?.H]); o.over?.(g, ctx); paper(g, env); return ctx;
    }

    // The sand a foot tears out: every push of every leg throws a fan of grains back along the run and up; each flies its own arc and is drawn as long as the shutter saw it go by.
    // dogs: runners; o: { v: m/s they run, n: grains a push, later: the lens 1/48 s on, side: −1 only what is farther than she, 1 only nearer }
    const GRAIN = ['#6d4728', '#9c6f42', '#c1935c', '#dcb67e', '#efd3a0'];
    function grains(g, cam, d, t, o = {}) {
        const v = o.v ?? VEL, N = o.n ?? 150, B = o.later ?? cam, own = cam.at(d.p.x, d.p.y + 0.3, d.p.z)[2]; g.save(); g.lineCap = 'round';
        for (const leg of ['hl', 'hr', 'fl', 'fr']) { const [a, b, x0] = Run.STAND[leg], hind = leg[0] === 'h', side = leg[1] === 'r' ? 1 : -1, z = side * (hind ? 0.055 : 0.03); for (let k = Math.floor(d.u - b) - 1; k <= Math.floor(d.u - a); k++) {
            const land = (d.u - k - a) / BT; if (land < 0 || land > 0.7) continue; const s0 = d.s - land * v + (x0 - 205) * W.UNIT, long = (b - a) / BT;
            for (let i = 0; i < N * (hind ? 1 : 0.55); i++) { const h = (q) => R3(i + k * 131 + (hind ? 7 : 3) * 977 + side * 41, q + d.n * 13), q = land - long * (0.25 + 0.75 * h(1)); if (q < 0 || q > 0.55) continue; const big = h(2) ** 5, up = (0.5 + 3.3 * h(3) ** 1.3) * (1 - 0.35 * big), bk = 0.8 + 5.4 * h(4) ** 1.4, out = (h(5) - 0.5) * 1.5, fly = (e) => { const y = 0.012 + up * e - 4.9 * e * e; return y < 0 ? null : P3(s0 - bk * e, d.lane - z - out * e + 0.05 * (h(6) - 0.5), y); }, p = fly(q); if (!p) continue; const A = cam.at(...p); if (A[2] < 0.12 || A[0] < -60 || A[0] > 1660 || A[1] > 960) continue; if (o.side && Math.sign(own - A[2]) !== o.side) continue;
                const p2 = fly(q + SHUT) ?? p, C = B.at(...p2), r = Math.max(0.5, Math.min(13, (0.0008 + 0.0011 * h(12) + 0.0066 * big) * cam.f / A[2])), dx = C[0] - A[0], dy = C[1] - A[1], l = Math.hypot(dx, dy), c = Math.min(1, ((o.streak ?? 9) * (0.3 + h(8))) / (l || 1)), al = Math.min(1, (o.a ?? 0.95) * Math.min(1, r * 1.5)) * (1 - (q / 0.55) ** 3); g.globalAlpha = al;
                // a grain is a dot drawn out by the shutter; a clod is a lump: its own corners, lit from above, dark below, crumbs coming off it
                if (r < 1.5) { g.strokeStyle = GRAIN[Math.min(4, (h(7) * 5.2) | 0)]; g.lineWidth = r * 2; g.beginPath(); g.moveTo(A[0] - dx * c / 2, A[1] - dy * c / 2); g.lineTo(A[0] + dx * c / 2 + 0.01, A[1] + dy * c / 2); g.stroke(); continue; }
                const n = 7, w = h(9) * 7 + q * 9 * (h(10) - 0.5), sl = [dx / (l || 1), dy / (l || 1)], st = 1 + Math.min(1.1, l / (r * 9)), V = Array.from({ length: n }, (_, k) => { const e = w + k / n * TAU, z = r * (0.72 + 0.5 * R3(i + k * 7, 21 + d.n)); let x = Math.cos(e) * z, y = Math.sin(e) * z * 0.82; const m = x * sl[0] + y * sl[1]; x += sl[0] * m * (st - 1); y += sl[1] * m * (st - 1); return [A[0] + x, A[1] + y]; }), form = () => { g.beginPath(); V.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
                const G = g.createLinearGradient(A[0] - r * 0.3, A[1] - r, A[0] + r * 0.3, A[1] + r), t0 = h(7); G.addColorStop(0, t0 > 0.4 ? '#f1d29a' : '#c99a62'); G.addColorStop(0.42, t0 > 0.4 ? '#bd8a52' : '#8f6238'); G.addColorStop(1, '#3a2420'); g.fillStyle = G; form(); g.fill(); g.save(); form(); g.clip(); for (let k = 0; k < r * 1.6; k++) { g.globalAlpha = al * 0.5; g.fillStyle = R3(i + k, 31) > 0.5 ? '#fbe6b8' : '#4a2c20'; g.fillRect(A[0] + (R3(i + k, 32) - 0.5) * 2 * r * st, A[1] + (R3(i + k, 33) - 0.5) * 2 * r, 1.3, 1.3); } g.restore(); g.globalAlpha = al; g.fillStyle = '#c99a62'; if (r > 3) for (let k = 0; k < 4; k++) g.fillRect(A[0] - dx * 0.1 * k + (R3(i + k, 34) - 0.5) * r * 3.4, A[1] - dy * 0.1 * k + (R3(i + k, 35) - 0.5) * r * 3, 1.6, 1.6); }
        } }
        g.restore();
    }
    // The poster's echo of a rival: her drawing in the blue of the night, the jacket still in its colour, let go in droplets from the belly down. k: how much of an echo (0: a dog like any other)
    function echo(G, h, ctx, d, k = 1) {
        const { b, c } = h, q = c.getContext('2d', { willReadFrequently: true }), im = q.getImageData(0, 0, c.width, c.height), O = im.data, m = c.width / b.w, up = d.p.y, y0 = ctx.cam.at(d.p.x, up + 0.5, d.p.z)[1], y1 = ctx.cam.at(d.p.x, up + 0.02, d.p.z)[1];
        for (let y = 0, j = 0; y < c.height; y++) { const Y = b.Y + (b.by + (y + 0.5) / m / b.s) * b.K, e = clamp((Y - y0) / (y1 - y0)); for (let x = 0; x < c.width; x++, j += 4) { if (!O[j + 3]) continue; const i = Math.min(b.h - 1, y / m | 0) * b.w + Math.min(b.w - 1, x / m | 0), jk = b.JAC?.[i] ? 0.24 : 0.7, l = (0.3 * O[j] + 0.59 * O[j + 1] + 0.11 * O[j + 2]) / 255, f = jk * k, z = smooth(0.02, 0.6, l); O[j] = lerp(O[j], 40 + 200 * z, f); O[j + 1] = lerp(O[j + 1], 66 + 184 * z, f); O[j + 2] = lerp(O[j + 2], 124 + 124 * z, f); const a = 1 - (1.5 * e - 0.1) * k; if (a < 1 && a < D.hash(x, y, 7)) O[j + 3] = 0; } }
        q.putImageData(im, 0, 0); h.put(G);
    }

    // ---- the people -------------------------------------------------------------------------------------------------
    // Who stands at the public's rail (lane 8.6, 0.95 m over the apron), as a dog meets them: one dark mass of hats and turned-up collars, and on it a thread of light. No faces, no coat one could describe; what the light finds is an edge:
    // of a brim, a shoulder, the knuckles of a glove, a cane, and white slips. They are the Stadium's own people come down to the rail, with arms.
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), RAILZ = P3(0, 8.6)[2], GAP = 0.44, UNDER = ['#101c40', '#180f18', 0.3];
    // Wool, felt, kid in the dark: a body colour close to ink; a crisp crescent where it looks to the light behind them; a breath of the sand's light on what looks down; a cold edge for as long as a flash bulb burns near it.
    // o: { hot: how much of that light, low: of the light from below, bulbs: [lamps] }
    // The light that draws them always stands behind them for the lens that looks: a little to its right, and high.
    const behind = (cam) => { const R = cam.R, x = -R[6] + 0.3 * R[0], z = -R[8] + 0.3 * R[2], l = Math.hypot(x, z) || 1; return [0.87 * x / l, 0.49, 0.87 * z / l]; };
    const mass = (dark, mid, rim, cam, o = {}) => { const a = rgb(dark), b = rgb(mid), c = rgb(rim), hot = o.hot ?? 1, low = o.low ?? 0.5, Q = cam.R, F = cam.f * (cam.k ?? 1.2), S = behind(cam), B = (o.bulbs ?? []).filter(Boolean), K = 3.3; return { mirror: 1, dark: 1, metal: (X, Y, Z, rf, x, y, z) => {
        const dx = cam.E[0] - x, dy = cam.E[1] - y, dz = cam.E[2] - z, d = Math.hypot(dx, dy, dz), vx = dx / d, vy = dy / d, vz = dz / d, nv = Math.sqrt(Math.max(0.0004, (1 + X * vx + Y * vy + Z * vz) / 2)), nx = (X + vx) / (2 * nv), ny = (Y + vy) / (2 * nv), nz = (Z + vz) / (2 * nv), w0 = F / Math.max(0.05, Q[6] * dx + Q[7] * dy + Q[8] * dz), h = D.hash(Math.floor(-(Q[0] * dx + Q[1] * dy + Q[2] * dz) * w0) & 4095, Math.floor(-(Q[3] * dx + Q[4] * dy + Q[5] * dz) * w0) & 4095, 7) - 0.5;
        const grp = smooth(0.25, 0.7, 0.5 + 0.5 * Math.sin(x * 1.9 + z * 3.1) * Math.sin(x * 0.63 + 1.7 + y)), up = smooth(-0.3, 0.9, ny), w = 0.05 + 0.5 * up * (0.45 + 0.55 * grp) + 0.10 * h; let r = lerp(a[0], b[0], w), g = lerp(a[1], b[1], w), q = lerp(a[2], b[2], w);
        const t0 = lerp(0.26, -0.04, smooth(2, 6, d)); let l = smooth(t0, t0 + 0.30, nx * S[0] + ny * S[1] + nz * S[2]); l = clamp((l + h * 1.8 * l * (1 - l)) * (0.6 + 0.4 * grp) * hot); r = lerp(r, c[0], l); g = lerp(g, c[1], l); q = lerp(q, c[2], l);
        const u = low * smooth(0.2, 0.95, -ny) * (0.6 + 0.5 * h); r += (120 - r) * u * 0.42; g += (66 - g) * u * 0.42; q += (48 - q) * u * 0.42;
        for (const L of B) { const bx = L.at[0] - x, by = L.at[1] - y, bz = L.at[2] - z, D2 = Math.hypot(bx, by, bz), k = clamp(1.5 * smooth(0.05, 0.75, (nx * bx + ny * by + nz * bz) / D2) * L.power / 5.6 / (1 + (D2 / 0.55) ** 2) + 0.2 * h * (D2 < 1.3)); if (k > 0) { r = lerp(r, 214, k); g = lerp(g, 228, k); q = lerp(q, 255, k); } }
        rf[0] = r * K; rf[1] = g * K; rf[2] = q * K; } }; };
    const WOOL = [['#080e26', '#172552', '#f2c27c'], ['#0b0d22', '#2c1830', '#ffd79a'], ['#090d24', '#2a2226', '#ffd08a'], ['#080f28', '#132244', '#e6b06a'], ['#0a0f28', '#24203c', '#f0b878']], FELT = [['#080e24', '#1e1c34', '#ffd48a'], ['#0b0d22', '#3a302a', '#fff0c8'], ['#080e26', '#172648', '#ffd79a'], ['#0b0c20', '#381c24', '#ffcf8c'], ['#0c0f24', '#463c34', '#fff2d2']];
    const cloths = (cam, o) => ({ ...Object.fromEntries(WOOL.map((w, i) => ['b1.c' + i, mass(...w, cam, { hot: 0.7, ...o })])), ...Object.fromEntries(FELT.map((w, i) => ['b1.h' + i, mass(...w, cam, { ...o, hot: 1.25 * (o.hot ?? 1) })])), 'b1.band': mass('#060a18', '#141a34', '#a07a50', cam, { ...o, hot: 0.4 }), 'b1.ink': mass('#04060f', '#070b1a', '#0a0f22', cam, { hot: 0, low: 0.12 }), 'b1.kid': mass('#0d0c1a', '#3a2a2c', '#ffe2b0', cam, { ...o, hot: 1.2, low: 0.9 }), 'b1.stick': mass('#0c0a14', '#4a2c1e', '#fff0c8', cam, { ...o, hot: 1.5, low: 0.9 }), 'b1.plume': mass('#1a1420', '#6a5038', '#fff0c8', cam, o), glint: { color: '#fff6dc', glow: 1, dark: 1 }, point: { color: '#ff7a2a', glow: 1.2, dark: 1 } });
    const darkHats = (cam, o) => ({ 'sh.felt': mass(...FELT[2], cam, o), 'sh.plush': mass(...FELT[0], cam, { ...o, hot: 1.2 }), 'sh.straw': mass('#22140f', '#7c4e26', '#ffe6ae', cam, o), 'sh.band': mass('#060a18', '#3a1420', '#ffb07a', cam, o), 'sh.lining': mass('#0c0a16', '#3a2018', '#e8a860', cam, o) });
    const NAMES = { coat: 'c', hat: 'h', band: 'b1.band', bandB: 'b1.band', fur: 'b1.ink', under: 'b1.ink', plume: 'b1.plume', slip2: 'pr.slip0', 'sh.glove': 'b1.kid', glint: 'glint', point: 'point' }, wear = (L, i, j) => L.map((q) => { const n = NAMES[q.mat]; return { ...q, mat: n === 'c' ? 'b1.c' + i : n === 'h' ? 'b1.h' + j : n ?? 'b1.h' + j }; }), stick = () => once('cane', () => Shoes.cane().map((q) => ({ ...q, mat: 'b1.stick' })));
    // One of them, standing at the origin and looking to +z; hy: how high the chin is; up 0 … 1: from leaning on the rail to an arm in the air; does: 0 a hat, 1 a cane, 2 slips, 3 a fist, else both hands stay on the rail; lod as the Stadium's
    const HATS5 = ['fedora', 'homburg', 'boater', 'top', 'fedora'];
    function one(n, hy, up, does, lod, o = {}) {
        const h = (q) => R3(n, q), kind = [0, 1, 4, 7, 0, 3, 2, 5, 6][(h(11) * 9) | 0], i = (h(12) * 5) | 0, j = (h(13) * 5) | 0, G = Stadium.person(kind, lod), m = h(14) > 0.5 ? 1 : -1, lean = (0.10 + 0.14 * h(21)) * (1 - 0.8 * up), out = [...wear(W.put(G.body, { y: hy - 0.5, rx: lean, z: -0.5 * lean }), i, j), ...wear(W.put(G.head, { y: hy, z: 0.02, ry: 0.4 * (h(15) - 0.5), rz: 0.10 * (h(16) - 0.5), rx: 0.05 - 0.16 * up }), i, j)];
        if (o.skirt !== false) out.push(...W.put(once('skirt' + (lod > 1), () => W.lathe([[0.235, -1.02], [0.225, -0.6], [0.215, -0.24]], 'coat', { n: lod > 1 ? 9 : 16, crease: 0.4 })), { y: hy - 0.5, sz: 0.66 }).map((q) => ({ ...q, mat: 'b1.c' + i })));
        if (lod < 3) for (const k of [-1, 1]) { const u = k === m && does < 4 ? up : 0, s = [0.185 * k, hy - 0.17, 0], e0 = [0.27 * k, hy - 0.40, 0.16], w0 = [(0.10 + 0.05 * h(17)) * k, 1.03 + 0.5 - (o.y ?? 0), 0.27], e1 = [0.29 * k, hy + 0.10, 0.10], w1 = [(0.22 + 0.05 * Math.sin(n + (o.wave ?? 0))) * k, hy + 0.37 + 0.06 * h(18), 0.13], mixv = (a, b) => a.map((v, q) => lerp(v, b[q], u)), wr = mixv(w0, w1); out.push(...wear(Shoes.sleeve(s, mixv(e0, e1), wr, 'coat', { seed: n + k, glove: 1 }), i, j));
            if (u > 0.3 && k === m) { const top = [wr[0] - 0.01 * k, wr[1] + 0.06, wr[2] + 0.02], a = 0.35 * Math.sin((o.wave ?? 0) + n * 1.7); if (does === 0) out.push(...Shoes.hat(HATS5[j], { x: top[0], y: top[1] + 0.03, z: top[2], turn: h(19) * 6, tip: 0.5 * k + a, roll: 0.5 * h(20) }).map((q) => ({ ...q, mat: 'b1.h' + ((j + 2) % 5) }))); if (does === 1) out.push(...W.put(stick(), { x: top[0] - 0.02 * k, y: top[1] - 0.30, z: top[2], rz: -0.5 * k + a, rx: 0.3 * h(20) })); if (does === 2) for (let q = 0; q < 3; q++) out.push(...W.put(Props.slip(q ? 0 : n % 3, 4), { x: top[0] + 0.035 * (q - 1), y: top[1] + 0.05, z: top[2] + 0.01 * q, rz: -0.35 * (q - 1) + a, rx: -0.2 })); } }
        return out;
    }
    // Smoke and breath under the roof, lit by what stands behind: a layer of the place goes to that light with the distance, most of it round the light itself, let go in droplets. o: { at: the light [az, el], c, near, far: metres, k, wide: degrees, under: only behind this z (under the roof) }
    function airlight(L, cam, o) {
        const A = L.c.getContext('2d', { willReadFrequently: true }), im = A.getImageData(0, 0, L.w, L.h), O = im.data, R = cam.R, S = aim(...o.at), c = rgb(o.c), w = Math.cos((o.wide ?? 60) * Math.PI / 180); for (let y = 0, i = 0; y < L.h; y++) for (let x = 0; x < L.w; x++, i++) { if (!O[i * 4 + 3]) continue; const m = L.D[i]; if (m < o.near) continue;
            const a = (L.box[0] + (x + 0.5) / L.res - cam.X) / cam.f, b = -(L.box[1] + (y + 0.5) / L.res - cam.Y) / cam.f, z0 = cam.E[2] + m * (R[2] * a + R[5] * b - R[8]), d = smooth(o.near, o.far, m) * (o.under ? smooth(o.under + 0.5, o.under - 0.5, z0) : 1); if (d < 0.01) continue; const q = Math.hypot(a, b, 1), t = ((R[0] * a + R[3] * b - R[6]) * S[0] + (R[1] * a + R[4] * b - R[7]) * S[1] + (R[2] * a + R[5] * b - R[8]) * S[2]) / q, v = d * o.k * smooth(w, 1, t) ** 1.3, z = clamp(0.78 * v + (v > D.hash(x, y, 11) ? 0.16 * Math.sqrt(v) : 0)); for (let n = 0; n < 3; n++) O[i * 4 + n] = lerp(O[i * 4 + n], c[n], z); }
        A.putImageData(im, 0, 0); return null;
    }
    // The rows along the rail → a layer. o: { from, to: along the rail, jump(x, row): 0 … 1 how far up they are now, rows, glow, lamps: [flash bulbs], look(x): where they turn (π/2 along +x), air: airlight's o, skip(x), wave: a phase for the arms, floor: how high the dark comes up }
    const hats = (cam, res, o) => () => {
        const N = 6, w = GAP * N, th = []; for (let k = Math.floor(o.from / w); k <= Math.floor(o.to / w); k++) {
            const x0 = k * w, c = cam.at(x0 + w / 2, 1.7, RAILZ - 0.3); if (c[2] < 0.4 || c[0] < -w * cam.f / c[2] || c[0] > 1600 + w * cam.f / c[2]) continue; const px = cam.f / c[2] * res, lod = px > 330 ? 0 : px > 130 ? 1 : px > 50 ? 2 : 3, rows = c[2] > 14 ? 2 : o.rows ?? 4;
            for (let r = 0; r < rows; r++) for (let i = 0; i < N; i++) { const n = (k + 60) * N + i + r * 611, h = (q) => R3(n, q), x = x0 + (i + 0.5 + (r % 2) * 0.5) * GAP + (h(1) - 0.5) * 0.14; if (o.skip?.(x)) continue; const j = Math.max(0, o.jump(x, r, n)), hop = j * (0.05 + 0.13 * h(3)), hy = 1.95 + 0.22 * (h(2) - 0.5) + r * 0.19 + hop, z = RAILZ - 0.30 - r * 0.46;
                th.push(...W.put(one(n, hy, j, (h(4) * 7) | 0, r > 1 ? Math.max(1, lod) : lod, { skirt: !r, wave: o.wave, y: 0 }), { x, z, ry: (h(5) - 0.5) * 0.7 + (o.look?.(x) ?? 0) })); }
        }
        if (!th.length) return null; const G = o.glow ?? 1, B = (o.lamps ?? []).filter(Boolean);
        const H = dusk(W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: [{ dir: [0.2, 0.6, 0.7], color: '#ffe2b0', power: 0.9 * G }, ...B], sky: UNDER, mats: { ...Props.mats('deco', cam), ...cloths(cam, { hot: G, low: 0.5 * G, bulbs: B }) } }), cam, 0.8, 1.5, [7, 11, 28], 0.85); if (H && o.air) airlight(H, cam, { ...o.air, k: o.air.k * 0.45 }); return H;
    };

    // ---- out of the boxes: B01, B16, B34 ----------------------------------------------------------------------------
    // Dog n, a seconds after it goes: crouched before that, then thrown out by its hind legs, then in its stride. o: { v: of the race's pace, to: [z where it was, z where it runs], over: [from, to m it has run while it changes over] }
    const LEAVES = 292 * World.UNIT;
    function starter(n, a, s, o = {}) {
        const x = Stadium.box(n), T = Moves.T.explode, v = o.v ?? 0.92; if (a <= 0) { const P = Moves.crouched(s + n); return { n, s: x.s, lane: x.lane, p: x, P }; } if (a < T) { const P = Moves.explode(a / T), p = Moves.at(x, P); return { n, s: p.x, lane: x.lane, p, P }; }
        const d = LEAVES + (a - T) * VEL * v, u = 0.9 + (a - T) * BT * v, [d0, d1] = o.over ?? [1.4, 9], to = o.to ?? x.lane, at = (d) => lerp(x.lane, to, smooth(d0, d1, d)), r = runner(n, x.s + d, at(d), u); r.p = { ...r.p, turn: r.p.turn - Math.atan2(at(d + 0.2) - at(d - 0.2), 0.4) }; return r;
    }
    // Rays round a disc, painted once with the airbrush: each has a knife edge on one side and is let go in droplets on the other, gold at the disc and blue where it ends
    const RAYS = 620, rays = (n = 22) => once('rays' + n, () => { const c = document.createElement('canvas'); c.width = c.height = RAYS * 2; const G = c.getContext('2d'), im = G.createImageData(RAYS * 2, RAYS * 2), O = im.data; for (let y = 0, i = 0; y < RAYS * 2; y++) for (let x = 0; x < RAYS * 2; x++, i += 4) {
        const u = x - RAYS + 0.5, v = y - RAYS + 0.5, r = Math.hypot(u, v) / RAYS; if (r > 1) continue; const a = (Math.atan2(v, u) / TAU + 1) * n, f = a - Math.floor(a), w = 0.42 + 0.3 * R3(Math.floor(a) % n, 5), e = Math.min(1, f * r * RAYS * TAU / n), d = e * (1 - smooth(0, w, f)) ** 0.9 * (1 - smooth(0.35, 1, r)), h = D.hash(x, y, 9), k = clamp(0.62 * d + (d > h ? 0.3 * Math.sqrt(d) : 0)), q = smooth(0.2, 0.75, r); O[i] = lerp(255, 96, q); O[i + 1] = lerp(206, 140, q); O[i + 2] = lerp(110, 190, q); O[i + 3] = 255 * k; } G.putImageData(im, 0, 0); return c; });
    function sunburst(g, disc, turn, a, size) { if (!disc || a <= 0.01) return; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, a); g.translate(disc.x, disc.y); g.rotate(turn); const R = disc.r * size; g.imageSmoothingQuality = 'high'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, disc.r * 1.01, 0, TAU, true); g.clip(); g.drawImage(rays(), -R, -R, R * 2, R * 2); g.restore(); }
    // The disc of the boxes is a thing of the place: it hangs behind the gate, 9 m of half its size, and goes away with it
    const SUN = [-59, 4.6, 0, 9], sunAt = (cam) => { const d = [0, 1, 2].map((i) => SUN[i] - cam.E[i]), h = Math.hypot(d[0], d[2]), D = 180 / Math.PI; return { az: Math.atan2(d[0], -d[2]) * D, el: Math.atan2(d[1], h) * D, r: Math.atan2(SUN[3], h) * D }; };
    // THE FRONT LENS. It lies on the sand before the gate and runs back from the four; the disc stands behind the crown of the boxes and stays as great as it was while the gate goes away under it.
    // o: { eye(s) → metres of the lens from the gate, y, z, mm(s), aim: [y, z](s), roll, dogs, open: s the gates fly, blaze 0 … 1 the light that comes out of the boxes with them, sky, place, lit }
    function front(g, env, sh, s, o) {
        const at = (s) => { const [a, b] = rumble(s, 0.8 * smooth(0.1, 0.5, s)), [y, z] = o.aim(s); return W.look([-40 + o.eye(s), o.y(s) + b, (o.z?.(s) ?? 0)], [-41, y + a + b, z], { mm: o.mm(s), roll: o.roll }); }, cam = at(s), later = at(s + SHUT), k = o.blaze * Math.exp(-Math.max(0, s - o.open) * 1.5) * smooth(o.open - 0.001, o.open + 0.04, s);
        const lamps = [{ dir: [-0.9, 0.42, 0.1], color: o.rim ?? '#ffae52', power: 0.9 * (o.lit ?? 1) }, ...[1, 2, 3, 4].map((n) => { const q = Stadium.box(n); return { at: [-40.9, 0.62, q.z], color: '#ffc46a', power: 3.4 * k + 0.12, reach: 4.2 }; })];
        race(g, env, { cam, later, t: sh.t, dogs: o.dogs, lamps, place: { gate: Stadium.thrown(s - o.open), ...o.place }, sky: { ...sunAt(cam), ...o.sky }, most: 130, n: 17, behind: (G, disc) => sunburst(G, disc, 0.05 * s * BT, (o.rays ?? 1) * (0.42 + 0.58 * Math.exp(-fract(s * BT + 1e-6) * 2.2)), 2.5 + 0.2 * Math.exp(-fract(s * BT + 1e-6) * 3)),
            under: (G, c) => { for (const n of [1, 2, 3, 4]) { const q = Stadium.box(n); if (k > 0.02) W.glow(G, cam, [-40.6, 0.55, q.z], 1.5, '#ffb347', 0.62 * k, [c.L]); } o.dogs.forEach((d) => grains(G, cam, d, sh.t, { later, side: -1, n: 170 })); }, over: (G) => o.dogs.forEach((d) => grains(G, cam, d, sh.t, { later, side: 1, n: 170 })) });
    }

    // ---- B01 · the drop --------------------------------------------------------------------------------------------------
    // THE FRONT LENS, 29 → 24 mm, five metres before the boxes; it runs back from them, slower than she runs at it.
    //  0      the blow: the four gates are flying up already; 1 leaves first (she is in the air on the third drawing), 3, 2, 4 each at its own moment      0.4  the lens goes: the boxes sink under the disc
    //  0.6 … 1.5  she crosses to the lens's side and comes at it, three strides, each greater; 2 at her right, 3 and 4 at the other side, on their own strides      1.56  cut with her fore feet about to land on us
    // Far to near: disc, its rays › masts › stand › the boxes › 4, 2, 3 › 1 › the sand
    Film.add('B01', (g, s, sh, env) => {
        const go = { 1: -0.13, 3: -0.05, 2: 0, 4: 0.05 }, to = { 1: 3.65, 2: 2.3, 3: 4.55, 4: 5.5 }, over = { 1: [0.6, 4.6], 2: [3, 10], 3: [1.4, 9], 4: [1.4, 9] }, v = { 1: 0.98, 2: 0.9, 3: 0.93, 4: 0.88 };
        front(g, env, sh, s, { open: 0, blaze: 1, roll: -0.05, eye: (s) => 5.1 + 0.3 * s + 9.4 * Math.max(0, s - 0.42) ** 1.25, z: (s) => -0.5 * smooth(0.7, 1.55, s), y: (s) => 0.5 - 0.1 * smooth(0, 1.2, s), mm: (s) => 24 + 5 * Math.exp(-s * 6), aim: (s) => [1.85 - 0.7 * smooth(0.1, 1.25, s), 0], dogs: [4, 2, 3, 1].map((n) => starter(n, s - go[n], s, { v: v[n], to: to[n], over: over[n] })) });
        flash(g, 0.2 * hit(s * BT, 0, 9), '#ffdf9c');
    });

    // ---- B02 · the approved frame, alive -----------------------------------------------------------------------
    // Lens: 32 mm, on the sand inside the first bend, a little over her back, running with her; it leads her a little and she gains on it.
    //  0      she is in full run already, the hare 2.75 m ahead on its rail, all of it in the picture, the other three behind her as echoes of spray      0 … 1.54  the lens lets her come forward by 0.24 m      each beat  one stride; the sand flies when her hind feet push
    //  1.54   cut in mid-stride
    // Far to near: disc › terrace, hats on its edge › wall › 4, 3, 2 (spray, their feet dissolve) › the hare and its rail › grains behind her › she › grains before her
    const B02 = (s) => { const q = 60 + s * VEL, [a, b] = rumble(s), k = smooth(0, 1.54, s); return { s: q, cam: W.look(P3(q - 0.6 + 0.24 * k, 2.05, 0.8 + b), P3(q + 0.62 + 0.24 * k, 7, 0.80 + b + a), { mm: 32, roll: -0.05 }) }; };
    Film.add('B02', (g, s, sh, env) => {
        const { s: q, cam } = B02(s), later = B02(s + SHUT).cam, b = s * BT, ec = (n, back, lane, u, up) => { const d = runner(n, q - back - 0.1 * Math.sin(b * 1.3 + n), lane, u); d.p = Stadium.track(d.s, lane, up + 0.04 * Math.sin(b * Math.PI * 2 + n)); return { ...d, shade: 0, after: (G, h, ctx) => echo(G, h, ctx, d) }; };
        const dogs = [runner(1, q, 4.7, b, { paint: { light: 1.2 } }), ec(2, 0.72, 5.7, b + 0.3, 0.26), ec(3, 1.2, 6.4, b + 0.55, 0.62), ec(4, 1.75, 7.1, b + 0.8, 0.98)];
        race(g, env, { cam, later, t: sh.t, dogs, hare: { s: q + 2.75 + 0.12 * Math.sin(b * 2.1), u: b, mirror: 0 }, sky: { az: 60, el: 8, r: 14 }, under: (G) => grains(G, cam, dogs[0], sh.t, { later, side: -1 }), over: (G) => grains(G, cam, dogs[0], sh.t, { later, side: 1 }) });
    });

    // ---- B03 · from just ahead of the hare -----------------------------------------------------------------------
    // Lens: 22 mm, inside the hare's rail and a metre ahead of it, as high as its belly, looking back down the bend: the hare is near and huge, seen from its front quarter as the dogs are, all in one space.
    //  0      the hare gallops on its arm, 1 is 1.6 m behind it      0 … 1.54  the four gain on it, she most: 1.1 m at the cut; the disc slides behind the bend      each beat  a stride of theirs, a bound of the hare's
    // Far to near: masts, disc › the bend's terrace › 4, 3 › 2 › 1 › the sand they throw › the rail › the hare, its arm, its carriage
    const B03 = (s) => { const q = 84 + s * VEL, [a, b] = rumble(s, 0.7), k = smooth(0, 1.54, s); return { s: q, cam: W.look(P3(q + 0.96 - 0.08 * k, 6.62 - 0.05 * k, 0.64 + b), P3(q - 1.4, 6.76, 0.84 + b + a), { mm: 22, roll: 0.05 }) }; };
    Film.add('B03', (g, s, sh, env) => {
        const { s: q, cam } = B03(s), later = B03(s + SHUT).cam, b = s * BT, k = smooth(0, 1.6, s), dogs = [runner(1, q - 1.62 + 0.52 * k, 6.05, b, { paint: { light: 1.25 } }), runner(2, q - 2.45 + 0.45 * k, 5.2, b + 0.3, { paint: { light: 1.9 } }), runner(3, q - 3.1 + 0.6 * k, 6.5, b + 0.55, { paint: { light: 1.4 } }), runner(4, q - 4.0 + 0.6 * k, 4.5, b + 0.8, { paint: { light: 1.4 } })];
        race(g, env, { cam, later, t: sh.t, dogs, hare: { s: q, u: b }, sky: { az: -20, el: 9, r: 12 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });

    // ---- B05 · THE ANSWER ----------------------------------------------------------------------------------------------
    // Two pictures of one shape: a head that looks to the left, one ear up, the gold disc behind the ear. First his, then hers, in the same place of the frame: he calls, she answers. No word is needed.
    //  HIS (beats 0 … 2)   41 mm, a hand off the fence and level with the hole, looking back up the straight. The iron shuts the right of the frame; his head is out of it in profile, his neck in the torn ring.
    //    0  the ear is on its way up · .25  up, a tremble, it stays; his head has gone over and round to the left, the eyes a drawing before it · 0 … 1.3  she comes down the straight with 4 and 3 at her flanks, small, in the light · 1.4 … 2  she goes by, out at the left; his head follows
    //    Far to near: night, disc › bowl, masts › sand › 3 › 1 › 4 › the yard › the fence, far end first › the torn ring › he (what of his chest would come through the sheet stays behind it)
    //  HERS (beats 2 … 4)   62 mm, the lens runs before her on his side of the sand and goes with her head three quarters of its rise and fall: what is left is her stride
    //    2  her eyes come round to us: we are where he is · 2.2 … 2.55  the near ear goes up, late · … 3.35  it stands · 3.35 … 3.6  both flat, the eyes front · 3.4 … 3.95  she runs away from the lens, out at the left: faster than it; what is left is 4, behind
    //    Far to near: night, disc › bowl › sand › 4 › 3 › she
    // The hare has gone by, the stand and the hare's rail are left out of both: they would cut the disc and her legs.
    const BARE = ['gap', 'stand', 'crowd', 'rails', 'infield', 'boxes', 'finish'];
    // The fence from the side: B20's torn iron, and the same sheet carried on along the yard
    const fence = () => once('b1-fence', () => { const I = Film.shared.holeIron, { HX, HY, FZ } = I, wavy = (x) => 0.0125 * Math.sin(x / 0.076 * TAU + 0.9), sheet = (a, b, y0, y1, n) => W.surf((u, v) => { const x = lerp(a, b, u); return [x, lerp(y0, y1, v), FZ + wavy(x)]; }, n, 1, 'b20-iron'); return [...I.iron(), ...sheet(HX - 0.2, HX + 0.2, 0, HY - 0.0995, 60), ...sheet(HX - 0.2, HX + 0.2, HY + 0.0995, 2.3, 60), ...sheet(28.6, HX - 0.2, 0, 2.3, 700), ...sheet(HX + 0.2, 38, 0, 2.3, 220)]; });
    // He, at the hole, s seconds after the cut
    const caller = (s) => { const { HX, HY, FZ } = Film.shared.holeIron, b = s * BT, k = Sign.k(s, { at: 0.02 }), look = lerp(-0.02, -0.52, smooth(0.0, 0.8, b)) + 0.62 * smooth(1.15, 2.1, b), push = smooth(-0.1, 0.5, b), size = 0.84, P = Moves.pupPeer(s, { life: 1, blink: 0, pose: { x: 8, neck: [-0.6, -0.7], nose: 0.05, nk1: [-0.60, look * 0.24, 0], nk2: [-0.70, look * 0.30, 0], hd: [lerp(-0.14, 0.05, push) + 0.05 * Math.sin(b * 9) * Math.exp(-b * 1.6) + 0.07 * smooth(1.2, 1.9, b), look * 0.55, 0], earR: [1.0, 1.05], earL: [1.35, 0.62] } }); P.lids = 1.05; P.look = [lerp(-0.42, 0.25, smooth(1.1, 1.8, b)), 0.05];
        return { P: Sign.his(P, k), pl: { x: HX, y: HY - 0.212 * size + lerp(0.004, 0.012, push), z: FZ - lerp(0.160, 0.125, push) * size, turn: Math.PI / 2, size } }; };
    // What of him is before the sheet has come through the hole: his chest, which the sheet would cut, stays behind it
    function through(H, I) { if (!H) return H; const { b: B, c } = H, q = c.getContext('2d', { willReadFrequently: true }), im = q.getImageData(0, 0, c.width, c.height), O = im.data, k = c.width / B.w, w = [], out = new Uint8Array(B.w * B.h); for (let i = 0; i < out.length; i++) if (B.A[i]) { W.spot(B, i, w); const z = w[2] - I.FZ; out[i] = (z < 0.055 && Math.hypot(w[0] - I.HX, w[1] - I.HY) > 0.062) || (z < 0.13 && w[1] < I.HY - lerp(0.012, 0.058, smooth(0.01, 0.10, z))) ? 1 : 0; } for (let y = 0, j = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, j += 4) if (out[Math.min(B.h - 1, y / k | 0) * B.w + Math.min(B.w - 1, x / k | 0)]) O[j] = 0; q.putImageData(im, 0, 0); return H; }
    function calls(g, env, s, t) {
        const I = Film.shared.holeIron, cam = W.look([I.HX + 0.60, 0.44, I.FZ + 0.05], [I.HX - 1, 0.555, I.FZ + 0.33], { mm: 41 }), him = caller(s), q = 22.6 + s * VEL, b = s * BT, dogs = [runner(1, q, 6.3, b), runner(4, q - 0.9, 4.9, b * 0.97 + 0.8), runner(3, q - 1.5, 7.0, b * 0.97 + 0.45)];
        // the disc is behind him: the warm light comes from there and draws his ear; the night fills what looks at us
        const lamps = [{ dir: [-0.95, 0.55, 0.45], color: '#ffc87a', power: 1.15 }, { dir: [0.9, 0.35, 0.35], color: '#7fa6f0', power: 0.6 }, { dir: [0.5, 0.2, 1], color: '#ffcf96', power: 0.45 }], sky = ['#5f86c8', '#8a5a30', 0.24], mats = once('b1-iron-mats', () => I.mats()), dim = lamps.map((l) => ({ ...l, power: l.power * 0.6 }));
        race(g, env, { cam, t, dogs, place: { without: BARE }, sky: { az: -94, el: 8, r: 13 }, set: [() => W.shoot(fence(), cam, { style: 'deco', res: env.k, fine: 1, lamps: dim, sky, mats })],
            extra: ({ L }) => [{ far: 0.7, put: (G) => through(W.hound(null, cam, him.pl, him.P, { who: 'puppy', style: 'deco', res: env.k, lamps, sky, behind: [L] }), I)?.put(G) }] });
    }
    // Where her head is, in metres
    const crown = (P, p) => { const { spec } = Rig.skin('greyhound'), J = spec.joints.head; return W.from(p, Pose.app(Pose.bones(spec, P)[Body.ID.head], [J[1] + 30, J[2], 0])); };
    // Rain or blown sand between the lens and what it looks at: drops of the place itself, so they come at a lens that runs. o: { v: the lens's own speed along x, k: how much }
    function weather(g, cam, t, kind, o = {}) {
        const rain = kind === 'rain', N = Math.round((rain ? 900 : 620) * (o.k ?? 1)), v = rain ? [-(o.v ?? VEL) - 1.5, -8.5, 0.8] : [-(o.v ?? VEL) - 7, -0.25, 1.2], box = [7, 3.4, 5.5], R = cam.R, sh = rain ? 1 / 55 : 1 / 70, m = (x, n) => x - n * Math.floor(x / n); g.save(); g.lineCap = 'round';
        for (let i = 0; i < N; i++) { const p = [0, 1, 2].map((a) => m(R3(i, 40 + a) * box[a] + v[a] * t * (0.85 + 0.3 * R3(i, 44)), box[a])), low = rain ? 1 : R3(i, 45) ** 1.6, a = (p[0] / box[0] - 0.5) * box[0], b = p[2] / box[2] * box[2] + 0.35, P = [cam.E[0] + R[0] * a - R[6] * b, 0.02 + (rain ? p[1] : p[1] * low * 0.9), cam.E[2] + R[2] * a - R[8] * b], A = cam.at(...P), B = cam.at(...P.map((q, j) => q + v[j] * sh)); if (A[2] < 0.3 || B[2] < 0.3) continue;
            const w = Math.min(rain ? 2.6 : 5, (rain ? 0.0011 : 0.0022) * (0.6 + R3(i, 46)) * cam.f / A[2]); g.globalAlpha = Math.min(0.8, (rain ? 0.5 : 0.62) * (0.4 + 0.8 * R3(i, 47)) * smooth(0.3, 0.7, A[2])); g.strokeStyle = rain ? (R3(i, 48) > 0.3 ? '#cfe0f4' : '#7fa6d8') : R3(i, 48) > 0.5 ? '#f0b070' : '#a8522c'; g.lineWidth = Math.max(0.8, w); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
        g.restore();
    }
    // HER ANSWER, close (how to call it: at the head of this file)
    function looks(g, env, b, t, o = {}) {
        const s = b / BT, q0 = (o.s ?? 33), lane = 6.3, wild = 0.55, tired = o.tired ?? 0, u0 = o.u0 ?? 0.35, at0 = (o.at ?? 0.2) + 0.3 * tired, hold = o.hold ?? 1.12, leave = o.leave === undefined ? 1.35 : o.leave, away = leave === null ? 0 : 2.0 * smooth(leave, leave + 0.85, b) ** 1.6, uAt = (s) => s * BT + u0;
        const lens = (s) => { const q = q0 + s * VEL, h = crown(Run.pose(uAt(s), STEP, { wild }), { x: 0, y: 0, z: 0, turn: 0 }), [a, c] = rumble(s, 0.4), y = lerp(0.56, h[1], 0.75), x = lerp(0.58, h[0], 0.6), z = 3.5 - lane; return W.look([q + x + 0.95, y + 0.03 + c, z - 0.92], [q + x - 0.03, y + 0.075 + c + a, z], { mm: o.mm ?? 62, roll: 0.03 }); }, cam = lens(s), later = lens(s + SHUT);
        const u = uAt(s), k = Sign.k(s, { at: at0 / BT, hold: hold / BT, back: 0.12 }), end = at0 + hold + 0.13, turn = smooth(at0 - 0.2, at0 + 0.3, b) * (1 - smooth(end, end + 0.3, b)), P = Sign.hers(Sign.glance(Run.pose(u, STEP, { muzzle: true, wild }), turn, 0.42, { pitch: -0.09 - 0.05 * tired }), k, { side: -1, tired }), q = q0 + s * VEL;
        const dogs = [{ ...runner(1, q + away, lane, u, { P }), skew: 0.3 }, ...(o.alone ? [] : [runner(4, q - 3.0 - 0.5 * s, 4.4, b * 0.97 + 0.8), runner(3, q - 2.6 - 0.5 * s, 6.4, b * 0.97 + 0.45)])];
        race(g, env, { cam, later, t, dogs, ...o.race, place: { without: [...BARE, 'masts'], ...o.race?.place }, sky: { beams: false, az: -132, el: 9, r: 13, ...o.sky }, over: (G, c) => { o.race?.over?.(G, c); if (o.weather) weather(G, cam, t, o.weather, { k: o.much }); } });
        return { cam };
    }
    Film.add('B05', (g, s, sh, env) => { s < 2 / BT - 1e-3 ? calls(g, env, s, sh.t) : looks(g, env, s * BT - 2, sh.t); });

    // ---- B06 · THE DUEL, won because of it ----------------------------------------------------------------------------
    // Lens: 46 mm on the infield side, before them at their height, running with them; it goes with her head a little more than half of its rise and fall. The gold disc stands low behind both heads.
    //    0  2 is a length ahead; her far ear (the one that answered) is still coming down, two drawings · each push of her hind legs (four of them) gains her a quarter of a length, nothing between them · 2 is half a stride out of step with her: one is stretched where the other is folded · 1.6 … 2.4  2 looks aside at her · 3.4  her nose is in front · 4  a head
    // Far to near: night, disc › bowl › sand › grains › 2 › she
    const duel = (s) => { const q = 30 + s * VEL, lane = 3.4, u = s * BT + 0.3, h = crown(Run.pose(u, STEP, { wild: 0.7 }), { x: 0, y: 0, z: 0, turn: 0 }), [a, b] = rumble(s, 0.5), y = lerp(0.57, h[1], 0.6), x = lerp(0.58, h[0], 0.45), z = 3.5 - lane; return { q, u, lane, cam: W.look([q + x + 1.05, y + 0.04 + b, z + 1.75], [q + x + 0.02, y + 0.05 + b + a, z - 0.35], { mm: 46, roll: -0.04 }) }; };
    Film.add('B06', (g, s, sh, env) => {
        const { q, u, lane, cam } = duel(s), later = duel(s + SHUT).cam, b = s * BT, step = (n) => smooth(n, n + 0.45, u - 0.55), gain = -0.10 + 0.17 * (step(0) + step(1) + step(2) + step(3)), k = Sign.k(s, { at: -1, hold: 1.0, back: 0.14 });
        const her = Run.pose(u, STEP, { muzzle: true, wild: 0.7 }), two = Run.pose(u * 0.98 + 0.42, STEP, { muzzle: true });
        const dogs = [runner(1, q + gain - 0.12, lane, u, { P: Sign.hers(her, k, { side: -1, tilt: 0 }) }), runner(2, q + 0.42 - 0.35 * gain, lane + 0.72, u * 0.98 + 0.42, { P: Sign.glance(two, smooth(1.6, 2.4, b), 0.35) })];
        race(g, env, { cam, later, t: sh.t, dogs, place: { without: [...BARE, 'masts'] }, sky: { beams: false, az: -33, el: 9, r: 14 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });

    // ---- B34 · THE HOLE IS EMPTY -----------------------------------------------------------------------------------------
    // Three pictures, the colour let out of all of them, the disc a cold white.
    //  SHE (0 … 1.25)      `looks`, the lens of her answer: she leads, and the ear is up already, before anybody has called
    //  THE HOLE (… 2.5)    B20's picture, B20's lens: the ring of iron, black, a weed that moves, nobody. The four go by behind us: their shadows over it, the sand they throw
    //  SHE (… 4)           50 mm, before her, going with the race: she has passed it and her head has stayed behind, turned back to the fence, BOTH ears up, one and then the other searching. Her run comes apart: half the pace in a second, though each foot still stands where it lands
    //                      3 goes past her on the fence side at .2, 2 on the other at 1.0; the lens goes with them, not with her: she gets smaller
    //    Far to near: night, disc › bowl, masts › sand › 2 › 1 › 3
    const COLD = { disc: 'white' }, GREY = (g, a) => { g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = a; g.fillStyle = '#808080'; g.fillRect(-400, -400, 2400, 1700); g.restore(); };
    // metres run after c seconds by one who slows from the pace of the race to `to` of it between the seconds a and z
    const slowing = (c, a, z, to) => { const x = clamp((c - a) / (z - a)), S = (z - a) * (x ** 3 - x ** 4 / 2) + Math.max(0, c - z); return VEL * (c - (1 - to) * S); };
    // The hole with nobody in it. The red that her jacket throws on his face is not wanted here (the hole must stay black): the picture is asked for without the race, and the shadows of the four are laid on the iron by themselves
    function emptied(g, env, b, t) {
        const I = Film.shared.holeIron; Film.shared.hole(g, env, b, t, { empty: true, by: false }); const L = W.still('B20', env, () => W.shoot(I.iron(), I.cam, { style: 'deco', res: env.k, lamps: [{ ...I.lamps[0], cast: I.iron() }, ...I.lamps.slice(1)], sky: ['#5f86c8', '#8a5a30', 0.22], mats: once('b20-mats', I.mats) }));
        const by = [[1, 2.26, 7.3], [2, 2.37, 5.4], [4, 2.46, 4.7], [3, 2.58, 5.9]].map(([n, at, lane], i) => runner(n, I.HX + (b - at) / BT * VEL, lane, b + i * 0.29)).filter((d) => Math.abs(d.s - I.HX) < 1.0); if (by.length) W.shadow(L, I.low, by.flatMap(bodyOf), { color: '#0a0f28', even: 1, soft: 0.02, floor: -9 }).put(g, 0.56);
    }
    function searching(g, env, s, t) {
        const b = s * BT, lane = 5.0, q0 = 39, d = slowing(s, 0.02, 0.5, 0.52), lens = (s) => { const [a, c] = rumble(s, 0.5), q = q0 + VEL * s * 0.86, e = [2.35, 0.62, 0.35], l = [0, 0.66, -0.12]; return W.look([q + e[0], e[1] + c, 3.5 - lane + e[2]], [q + l[0], l[1] + a + c, 3.5 - lane + l[2]], { mm: 50, roll: -0.05 }); }, cam = lens(s), later = lens(s + SHUT);
        const u = 0.2 + d / (STEP * W.UNIT), up = smooth(0.0, 0.3, b), P0 = Run.pose(u, STEP, { muzzle: true }), turn = 1 - 0.35 * Math.sin(b * 5) * smooth(0.6, 1, b) * 0.4, P = Sign.glance(P0, 1, 1.75 * turn, { pitch: -0.35 }), stand = (e, k, f, r = -0.08) => [lerp(e?.[0] ?? 1, k, up), lerp(e?.[1] ?? 0.8, f, up), r, 0.05];
        P.earL = stand(P.earL, 0.02 + 0.10 * Math.sin(b * 7), 0.45); P.earR = stand(P.earR, 0.26 - 0.10 * Math.sin(b * 7 + 0.8), 0.15, -0.62); P.brow = 1; P.look = [-0.5, 0.05];
        const dogs = [runner(1, q0 + d, lane, u, { P }), runner(3, q0 - 0.7 + s * VEL * 1.10, lane + 0.85, b * 1.05 + 0.6), runner(2, q0 - 2.3 + s * VEL * 1.16, lane - 0.8, b * 1.05 + 0.15)];
        race(g, env, { cam, later, t, dogs, place: { without: BARE }, sky: { ...COLD, beams: false, az: -96, el: 8, r: 12 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, t, { later, n: 90 })) });
    }
    Film.add('B34', (g, s, sh, env) => {
        const b = s * BT; if (b < 1.25) looks(g, env, b, sh.t, { at: -1, hold: 9, leave: null, u0: 0.62, tired: 0.25, sky: COLD }); else if (b < 2.5) emptied(g, env, 1.62 + (b - 1.25), sh.t); else searching(g, env, s - 2.5 / BT, sh.t); GREY(g, 0.35);
    });

    // A flash bulb over somebody's head: one white frame that lights its neighbours, a second one, then the wire going red and a curl of smoke. tau: seconds since; bulbLamp: its light on what is near
    const bulbLamp = (at, tau) => (tau < 0 || tau > 0.13 ? null : { at: [at[0], at[1] + 0.05, at[2] + 0.35], color: '#e6f0ff', power: 5 * (1 - tau / 0.13) ** 1.2 + 0.6, reach: 2.4 });
    function bulb(g, cam, at, tau) {
        if (tau < 0 || tau > 0.7) return; const c = cam.at(...at); if (c[2] < 0.3) return; const px = cam.f / c[2], k = Math.max(0, 1 - tau / 0.15); if (k) { W.glow(g, cam, at, 1.7 * (0.6 + k), '#dcebff', 0.95 * k, []); W.glow(g, cam, at, 0.5, '#ffffff', k, []); Blaze.glint(g, c[0], c[1], px * 0.62 * (0.55 + 0.45 * k), k); }
        else { W.glow(g, cam, at, 0.09, '#ff8a3c', 0.9 * (1 - tau / 0.7), []); } if (tau > 0.04) W.glow(g, cam, [at[0] + 0.03 * Math.sin(tau * 9), at[1] + 0.12 + 0.4 * tau, at[2]], 0.14 + 0.36 * tau, '#9fb0d0', 0.30 * (1 - tau / 0.7), []);
    }
    // A hat in the air: up out of a hand, turning about its crown and tumbling, down; it hits the sand on its brim, hops once and lies there. from [x, y, z], v m/s, t seconds since it left
    function flying(kind, t, from, v, q) {
        if (t < 0) return []; const G = 8.4, F = 0.022, land = (v[1] + Math.sqrt(v[1] ** 2 + 2 * G * (from[1] - F))) / G, d = (e) => (1 - Math.exp(-0.9 * e)) / 0.9, X = (e) => [from[0] + v[0] * d(e), from[2] + v[2] * d(e)], e = Math.min(t, land), [x, z] = X(e), w = 4 + 3 * R3(q, 3), m = (R3(q, 4) > 0.5 ? 1 : -1) * (2.2 + 2 * R3(q, 5)), tip0 = 0.3 + m * land, rest = Math.round(tip0 / (2 * Math.PI)) * 2 * Math.PI;
        if (t < land) return Shoes.hat(kind, { x, y: from[1] + v[1] * t - G * t * t / 2, z, turn: q + w * t, tip: 0.3 + m * t, roll: 0.7 * Math.sin(t * 3 + q) }); const a = t - land, hop = Math.min(1, a / 0.26), k = smooth(0, 0.34, a), vx = v[0] * Math.exp(-0.9 * land) * 0.28, vz = v[2] * Math.exp(-0.9 * land) * 0.28;
        return Shoes.hat(kind, { x: x + vx * d(3 * a) / 3 * 3 * (1 - k * 0.3), y: F + 0.30 * hop * (1 - hop), z: z + vz * d(3 * a), turn: q + w * land + w * 0.35 * k, tip: lerp(tip0, rest, k) + 0.12 * Math.exp(-a * 7) * Math.sin(a * 30), roll: 0.7 * Math.sin(land * 3 + q) * (1 - k) });
    }

    // Slips let go: up out of the hands, out of breath, and down like snow, see-sawing. n of them from beat to beat after `from` (seconds since the first), box: [x0, x1, y, z]
    function snow(t, n, [x0, x1, y0, z0], o = {}) {
        const out = []; for (let i = 0; i < n; i++) { const h = (q) => R3(i, q + 90), a = t - (o.over ?? 1.6) * h(1) ** 1.5; if (a < 0) continue; const vy = 2.6 + 2.2 * h(2), D1 = (1 - Math.exp(-2.6 * a)) / 2.6, y = Math.max(0.01, y0 + (vy + 1.05) * D1 - 1.05 * (0.8 + 0.4 * h(3)) * a), air = y > 0.02 ? 1 : 0, f = 5 + 3 * h(4), sw = Math.sin(a * f + 6 * h(5)) * air;
            out.push(...W.put(Props.slip(h(6) > 0.85 ? 1 : 0, 3 * (h(7) - 0.3)), { x: lerp(x0, x1, h(8)) + (o.vx ?? 0.6) * (h(9) - 0.4) * 2 * D1 + 0.10 * sw, y, z: z0 + (o.vz ?? 2.2) * h(10) * D1 * 1.6 + 0.12 * Math.cos(a * f), rx: (-Math.PI / 2 + 0.9 * sw) * (air ? 1 : 1), ry: 6 * h(11) + 1.5 * a * air, rz: 0.8 * Math.cos(a * f + 1) * air })); }
        return out;
    }

    // The light at the finish: the disc hangs where the rail ends, low; what it draws, and what is in the air before it: hats as dark as the people's, slips that the light comes through
    const LINE = { az: 82, el: 13, r: 12 }, HAZE = { at: [66, 8], c: '#e09a48', near: 5, far: 24, k: 0.62, wide: 46, under: -5.4 }, aloft = (th, cam, res, S, o) => W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: [...S.lamps, { dir: [0.2, -0.7, 0.6], color: '#ffd9a0', power: 0.9 }], sky: S.sky, mats: { ...Shoes.mats('deco', cam), ...Props.mats('deco', cam), ...darkHats(cam, o) } });
    // ---- B09 · the finish ---------------------------------------------------------------------------------------
    // Lens: 24 mm, as low as she is. It runs back before her, lets her come level at the line, and goes on behind her shoulder: she is in the picture from the first drawing to the last, and what she has won comes up round her.
    //  0      they come, along the track: she before 2, 4 and 3          beat 3 (1.17 s)  her nose is on the line, side on: the first bulb, the hats go up, one after another from there
    //  1.25 … 2.7  she lets go: from the pace of the race to less than half of it; her strides stay hers, only slower; 2 comes up behind her, 4 drops back
    //  1.4 … 1.9  behind her now: the rail with its rows of hats and arms, all running to one point, and the disc at the end of it          beats 4 … 7   a bulb on each; hats and slips in the air, some before the disc
    // Far to near: disc, masts › roof › balcony › the rows of hats, the fourth to the first › the public's rail › the wall and the hare's rail › 2, 3 › she › 4 › the slips and the hats in the air
    const herAt = (s) => -4.76 + slowing(s, 1.25, 2.7, 0.46), B09 = (s) => {
        const her = herAt(s), k = smooth(0.45, 1.9, s), k2 = smooth(1.7, 3.1, s), [a, b] = rumble(s, 1 - 0.7 * smooth(1, 1.8, s)), z = -1.75, off = lerp(3.76, -2.0, k) + 0.25 * k2, E = [her + off + a, lerp(0.55, 0.42, k) + b, lerp(0.05, -0.25, k) + 0.75 * Math.sin(Math.PI * k)];
        return { her, cam: W.look(E, [her + 0.2 + 0.55 * k, 0.62 + 0.34 * k, z + -0.3 * k], { mm: 24 + 1.5 * k2, roll: -0.03 * (1 - k) - 0.045 * k }) };
    };
    // [beat, metres before her when it goes, how high, row]; [hat, beat, metres before her, how high, z, m/s along x y z]
    const BULBS = [[3, 1.0, 2.32, 0], [3.25, 3.4, 2.5, 1], [4, 3.2, 2.46, 0], [4.5, 1.6, 2.65, 1], [5, 4.4, 2.45, 0], [5.12, 2.0, 2.7, 1], [6, 3.0, 2.66, 1], [6.5, 5.4, 2.45, 0], [7, 2.6, 2.48, 0], [7.25, 4.4, 2.7, 2]].map(([bt, x, y, r]) => [bt, herAt(bt / BT) + x, y, r]);
    const FLUNG = [['boater', 3.35, 2.6, 2.4, RAILZ, 0.9, 4.3, 2.0], ['fedora', 3.7, 5.0, 2.5, RAILZ - 0.4, -0.3, 5.1, 1.7], ['top', 4.0, 3.2, 2.45, RAILZ, 0.6, 5.0, 1.5], ['homburg', 4.3, 5.6, 2.5, RAILZ - 0.3, -0.5, 5.2, 2.2], ['boater', 4.7, 4.0, 2.5, RAILZ - 0.5, 0.2, 5.6, 1.9], ['fedora', 5.1, 2.8, 2.4, RAILZ, 0.4, 5.0, 1.3], ['boater', 5.6, 5.0, 2.4, RAILZ, -0.5, 5.3, 2.3], ['homburg', 6.0, 3.0, 2.5, RAILZ - 0.2, 0.3, 5.2, 1.6], ['boater', 4.2, 7.4, 2.5, RAILZ, 0.3, 6.0, 2.6], ['fedora', 4.55, 8.6, 2.5, RAILZ, 0.1, 6.3, 3.0], ['boater', 5.0, 7.0, 2.5, RAILZ, 0.5, 6.0, 3.2], ['top', 5.3, 8.0, 2.5, RAILZ, 0.0, 6.4, 2.4], ['homburg', 5.8, 6.4, 2.5, RAILZ, 0.6, 6.0, 3.0], ['boater', 6.2, 6.8, 2.5, RAILZ, 0.2, 6.2, 2.6]].map(([n, bt, x, ...r]) => [n, bt, herAt(bt / BT) + x, ...r]);
    Film.add('B09', (g, s, sh, env) => {
        const { her, cam } = B09(s), later = B09(s + SHUT * lerp(1, 0.4, smooth(1.5, 2.3, s))).cam, b = s * BT, up = (x, r) => { const q = b - 3 - 0.09 * Math.abs(x - 11) - 0.35 * R3(Math.round(x * 9), r + 3); return q < 0 ? 0.10 * Math.max(0, Math.sin(b * Math.PI + x * 2)) : Math.min(1, q * 2.4) * (0.5 + 0.5 * Math.abs(Math.cos(Math.PI * (q + 0.3 * R3(Math.round(x * 9), r))))); };
        const L0 = STEP * W.UNIT, go = (n, back, lane, u0, to) => { const d = slowing(s, 1.25, 2.7, to); return runner(n, -4.76 - back + d, lane, u0 + d / L0); };
        const dogs = [go(1, 0, 5.25, -0.11, 0.46), go(2, 1.62, 6.0, 0.5, 0.5), go(4, 2.4, 4.9, 0.75, 0.2), go(3, 3.7, 6.3, 0.3, 0.52)];
        // [second it goes, along the rail, how high, row] and [kind, beat, from, m/s]
        const bulbs = BULBS.map(([bt, x, y, r]) => [(b - bt) / BT, [x, y, RAILZ - 0.12 - r * 0.5]]), air = [...FLUNG.flatMap(([kind, bt, x, y, z, vx, vy, vz], i) => flying(kind, (b - bt) / BT, [x, y, z], [vx, vy, vz], i)), ...snow((b - 3.1) / BT, 150, [11, 30, 2.3, RAILZ + 0.1])];
        const ctx = race(g, env, { cam, later, t: sh.t, dogs, set: [(S, L) => airlight(L, cam, HAZE), hats(cam, env.k, { from: -18, to: 44, jump: up, air: HAZE, wave: b * Math.PI, look: (x) => clamp((her - x) * 0.12, -0.9, 0.9), lamps: bulbs.map(([q, p]) => bulbLamp(p, q)) })], place: { wild: smooth(1.0, 1.4, s) }, sky: LINE, casts: air, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 60 })),
            extra: ({ S, L }) => { if (!air.length) return []; const H = W.veil(aloft(air, cam, env.k, S), [L]); return H ? [{ far: 1.2, put: (G) => H.put(G) }] : []; },
            over: (G) => { for (const [q, p] of bulbs) bulb(G, cam, p, q); } });
    });

    // ---- B16 · another race: the four thrown out like shots ----------------------------------------------------------
    // Lens: 24 mm, two and a half metres before the boxes on the infield side, a dog's height. It waits; then it goes with her, a twentieth of a second late, steps back to let her by, and ends looking after them.
    //  0      four crouch behind the bars (the boxes of B01)      0.39 (beat 1)  the four gates fly up      0.42 … 0.56  1, 3, 2, 4 go, each at its own moment: hind legs thrown straight, then the first bound
    //  0.85 … 1.1  she comes down on the sand before the lens, the others behind her out of their doors      1.2  she goes by it, filling the picture      1.5  the four are gone to the right, she a length ahead
    // Far to near: disc, masts › stand › boxes 4, 3, 2, 1 with their dogs › the gates › the sand they throw › 4, 3, 2, 1
    Film.add('B16', (g, s, sh, env) => {
        const b = s * BT, go = 0.39 + 0.0, up = s < go ? Stadium.dropped(s) : Stadium.thrown(s - go), at = (s) => { const x = starter(1, s - go - 0.03 - 0.05, s).p.x, k = smooth(-40.2, -36.6, x), k2 = smooth(-38.6, -33, x); return W.look([-37.0 + 0.9 * k2, 0.46, 2.3 + 0.9 * smooth(-40, -37, x)], [Math.max(-39.65, x + 0.1 - 0.5 * k2), 0.70 - 0.04 * k, lerp(0.15, -0.1, k)], { mm: 24, roll: -0.035 }); }, cam = at(s), later = at(s + SHUT);
        const dogs = [4, 3, 2, 1].map((n) => starter(n, s - go - 0.03 - [0, 0, 0.1, 0.05, 0.14][n], s));
        race(g, env, { cam, later, t: sh.t, dogs, place: { gate: up }, sky: { az: -30, el: 13, r: 11 }, under: (G) => dogs.forEach((d) => d.u && grains(G, cam, d, sh.t, { later, n: 110 })) });
    });

    // ---- B10 · photo finish ----------------------------------------------------------------------------------------
    // Two bulbs, two pictures: time stands, only the lens goes on a little through what hangs in the air. Behind the rail there is grain and hats, almost black; she is the only white.
    //  0      the bulb: a white frame, two pale ones, and the first print: 35 mm, square to the line, the four of them, hats in the air
    //  beat 2 (0.78 s)  the second, close: her head, and the wire that the basket of her muzzle touches   beat 3  the judge's red pencil goes round it
    // Far to near: roof › crowd › rail › 3 › 4 › 2 › she › the wire (in her plane) › grains › the margin of the print, the pencil
    // Silver on cream paper: the lights keep their drawing, the shadows are the blue of the ink; only the red of jacket 1 is left
    function silver(g, k = 1) {
        const c = g.canvas, im = g.getImageData(0, 0, c.width, c.height), O = im.data, T = Array.from({ length: 256 }, (_, i) => { const v = i / 255, e = smooth(0.03, 0.72, v) * 0.93 + 0.07 * v; return e < 0.5 ? [10, 14, 34].map((a, q) => lerp(a, [126, 112, 100][q], e * 2)) : [126, 112, 100].map((a, q) => lerp(a, [255, 246, 222][q], e * 2 - 1)); });
        for (let i = 0; i < O.length; i += 4) { const R = O[i], G = O[i + 1], B = O[i + 2], l = Math.min(255, 0.34 * R + 0.56 * G + 0.10 * B) | 0, t = T[l], red = clamp((R - 1.75 * Math.max(G, B)) / 40) * clamp((R - 60) / 40) * clamp((0.24 * R - G + B) / (0.12 * R + 1)); for (let q = 0; q < 3; q++) O[i + q] = lerp(O[i + q], lerp(t[q], [R * 1.05, G * 0.8, B * 0.75][q], red), k); }
        g.putImageData(im, 0, 0);
    }
    // how far forward her nose is: [x, y, z]
    const tip = (d) => { const [{ g: { p }, M }] = bodyOf(d); let b = [-1e9, 0, 0]; for (let i = 0; i < p.length; i += 3) { const y = M[3] * p[i] + M[4] * p[i + 1] + M[5] * p[i + 2] + M[10], x = M[0] * p[i] + M[1] * p[i + 1] + M[2] * p[i + 2] + M[9]; if (y > 0.4 && x > b[0]) b = [x, y, M[6] * p[i] + M[7] * p[i + 1] + M[8] * p[i + 2] + M[11]]; } return b; };
    const B10 = (s) => { const two = s >= 2 / BT, q = two ? s - 2 / BT : s, e = 1 - Math.exp(-q * 2.2); return { two, q, cam: two ? W.look([10.02 - 0.12 * e, 0.62, -0.52 - 0.07 * e], [9.92 - 0.12 * e, 0.62, -1.75], { mm: 42 }) : W.look([9.95 - 0.30 * e, 0.60, 0.75 - 0.12 * e], [9.40 - 0.08 * e, 0.66, -1.75], { mm: 30 }) }; };
    Film.add('B10', (g, s, sh, env) => {
        const { two, q, cam } = B10(s), t = Song.B(11.5), b = 3.02, u = 2.9, her = 10 - tip(runner(1, 0, 5.25, u))[0], up = (x, r) => { const h = R3(Math.round(x * 9), r + 3); return 0.35 + 0.65 * h; };
        const dogs = [runner(1, her, 5.25, u), runner(2, her - 1.62, 6.0, u + 0.61, { paint: { light: 2.6 } }), runner(4, her - 2.4, 4.9, u + 0.86, { paint: { light: 1.2 } }), runner(3, her - 3.7, 6.0, u + 0.4)], air = [['boater', 0.35, 9.4], ['fedora', 0.5, 10.5], ['top', 0.42, 8.6], ['boater', 0.6, 11.1]].flatMap(([kind, a, x], i) => flying(kind, a, [x, 2.2, RAILZ], [0.3 * (i - 1.5), 4.2, 2.2], i)).concat(snow(0.62, 60, [6, 14, 2.3, RAILZ + 0.1], { over: 0.55 }));
        race(g, env, { cam, t, dogs, set: [hats(cam, env.k, { from: 4, to: 16, x: 10, jump: up, glow: 0.5, look: () => 0.5, lamps: [bulbLamp([10.9, 2.42, RAILZ - 0.12], 0.085)] })], place: { wild: 1 }, sky: LINE, casts: air, under: (G) => dogs.forEach((d) => grains(G, cam, d, t, { n: 110 })),
            extra: ({ S, L }) => { const H = W.veil(aloft(air, cam, env.k, S), [L]); return H ? [{ far: 3, put: (G) => H.put(G) }] : []; },
            over: (G) => {
                silver(G); const flash = q < 0.03 ? 1 : 0.85 * Math.exp(-q * 13), h = Deco.hash, n = [10, -1.75], top = cam.at(n[0], 3.2, n[1]), low = cam.at(n[0], 0, n[1]);
                // the wire of the camera's slit, a hair across the whole print, light where the print is dark
                G.save(); G.globalCompositeOperation = 'difference'; G.strokeStyle = 'rgba(225,215,195,.9)'; G.lineWidth = two ? 2.6 : 1.8; G.beginPath(); G.moveTo(top[0] + (top[0] - low[0]) * 0.3, -10); G.lineTo(low[0] - (top[0] - low[0]) * 0.3, 910); G.stroke(); G.restore();
                // the judge's pencil: round her nose in one stroke that overshoots, wax on paper
                if (two && q > 1 / BT - 0.12) { const T = tip(dogs[0]), m = cam.at(T[0] - 0.02, T[1], T[2]), k = ease(0, 1, (q - 1 / BT + 0.12) / 0.34), N = 150, R = [118, 88]; for (let i = 0; i < N * k; i++) { const a = -2.3 + i / N * 7.3, r = 1 + 0.10 * Math.sin(a * 0.5 + 1) + 0.05 * (i / N), x = m[0] + 4 + R[0] * r * Math.cos(a), y = m[1] + R[1] * r * Math.sin(a + 0.12), w = 7 * (0.75 + 0.35 * Math.sin(a * 1.5 + 2)) * (i < 6 ? i / 6 : 1); for (let j = 0; j < 9; j++) { const e = h(i, j, 5) * TAU, d = Math.sqrt(h(i, j, 6)) * w; G.globalAlpha = 0.35 + 0.6 * h(i, j, 8); G.fillStyle = h(i, j, 9) > 0.3 ? '#cf2a22' : '#a3161a'; G.beginPath(); G.ellipse(x + d * Math.cos(e) * 0.7, y + d * Math.sin(e) * 0.7, 2.4 * h(i, j, 10) + 0.7, 1.4, a + 1.57, 0, 7); G.fill(); } } G.globalAlpha = 1; }
                // the margin of the print
                G.fillStyle = '#f6edd8'; G.beginPath(); G.rect(0, 0, 1600, 900); G.roundRect(30, 30, 1540, 840, 5); G.fill('evenodd'); G.strokeStyle = 'rgba(20,18,34,.55)'; G.lineWidth = 1.4; G.beginPath(); G.roundRect(30, 30, 1540, 840, 5); G.stroke();
                G.fillStyle = `rgba(255,250,235,${flash})`; G.fillRect(0, 0, 1600, 900);
            } });
    });

    // ---- B25 · the lens skims the sand beside her feet ---------------------------------------------------------------
    // Lens: 30 mm, a hand's breadth off the sand, behind her fore feet and half a metre inside her, running with her: only what is below her belly fits. The disc stands at the end of the straight.
    //  each beat (0.39 s): 0 the two fore feet, one after the other      0.55 the hind feet land BEFORE where the fore feet were, the claws dig, the sand goes back      0.7 they push off beside the lens: a handful comes at the glass, sticks, slides      0.8 … 1 the long flight: only her shadow on the sand
    //  1.54  cut on a push
    // Far to near: sky, disc › the stand › 2, 3 › the furrows › the sand behind her › she › the sand before her › what sticks on the glass
    // Every place where one of her feet has stood: { x, z, t0 (seconds of the shot it came down), long (it stays), hind, push: the second it lets go }
    const steps = (d, s, back = 1.2) => ['hl', 'hr', 'fl', 'fr'].flatMap((leg) => { const [a, b, x0] = Run.STAND[leg], hind = leg[0] === 'h', side = leg[1] === 'r' ? 1 : -1, z = side * (hind ? 0.055 : 0.03), out = []; for (let k = Math.floor(d.u - b) - 3; k <= Math.floor(d.u - a); k++) { const land = (d.u - k - a) / BT; if (land < -0.02 || land > back) continue; out.push({ x: d.s - land * VEL + (x0 - 205) * W.UNIT, z: d.p.z + z, land, long: (b - a) / BT, hind, k: k * 4 + (hind ? 2 : 0) + (side > 0 ? 1 : 0) }); } return out; });
    // What they leave in the raked sand: a furrow, dug towards the back, a lip of sand round it, and the crumbs beyond
    function furrows(g, cam, F, light = [0, 1]) {
        g.save(); for (const f of F) { const e = clamp(f.land / f.long), L = (f.hind ? 0.17 : 0.11) * (0.35 + 0.65 * e), w = f.hind ? 0.050 : 0.040, c = cam.at(f.x, 0, f.z); if (c[2] < 0.12) continue; const at = (u, v, y = 0) => cam.at(f.x + 0.03 - u * L - 0.02, y, f.z + v * w), ring = (k, y, j) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, r = 1 + 0.14 * Math.sin(a * 3 + f.k) + 0.10 * (R3(i + f.k * 31, j) - 0.5); return at(0.5 - 0.55 * k * r * Math.cos(a), k * r * Math.sin(a) * (1 + 0.25 * Math.cos(a)), y); }), fill = (P, c, a = 1) => { if (P.some((p) => p[2] < 0.08)) return; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
            fill(ring(1.75, 0, 41), '#5a3524', 0.35); fill(ring(1.5, 0.010, 42), '#e8c288', 0.9); fill(ring(1.22, 0.012, 43), '#f6dcaa', 0.8); fill(ring(1.0, 0.004, 44), '#8a5a38'); fill(ring(0.8, -0.006, 45), '#3c2230'); fill(ring(0.42, -0.010, 46), '#1c1230', 0.8);
            for (let i = 0; i < 150; i++) { const h = (q) => R3(i + f.k * 173, 47 + q), a = h(0) * TAU, r = 1.1 + 2.8 * h(1) ** 1.8, p = at(0.5 - 0.6 * r * Math.cos(a), r * Math.sin(a), 0.003), big = h(2) ** 6, q = Math.max(0.6, (0.0009 + 0.0042 * big) * cam.f / p[2]); if (p[2] < 0.1 || q > 9) continue; g.globalAlpha = 0.55; g.fillStyle = '#4a2c22'; g.fillRect(p[0] - q * 1.6, p[1] - q * 0.1, q * 2.6, q * 0.9); g.globalAlpha = 0.95; g.fillStyle = GRAIN[1 + (h(3) * 4 | 0)]; g.beginPath(); for (let k = 0; k < 6; k++) { const e = k / 6 * TAU, m = q * (0.7 + 0.5 * R3(k + i * 6, 60)); g[k ? 'lineTo' : 'moveTo'](p[0] + Math.cos(e) * m, p[1] - q * 0.4 + Math.sin(e) * m * 0.75); } g.closePath(); g.fill(); } } g.restore();
    }
    // Sand that reaches the glass. Each hind foot that lets go sends one handful at the lens: two drawings of long streaks out of the foot, then it sticks: a dozen scabs, each a heap of grains, thick in the middle, loose at its rim; they slip down and let go before the next
    function onGlass(g, cam, F) {
        g.save(); g.lineCap = 'round'; for (const f of F.filter((f) => f.hind)) { const e = f.land - f.long * 0.75, c0 = cam.at(f.x, 0.02, f.z), o = c0[2] < 0.1 ? [-60, 780] : [clamp(c0[0], -60, 900), clamp(c0[1], 560, 800)], h0 = (i, q) => R3(i + f.k * 53, 200 + q); if (e < 0 || e > 0.66) continue;
            for (let i = 0; i < 420 && e < 0.19; i++) { const h = (q) => h0(i + 400, q), q = e - 0.09 * h(1); if (q < 0 || q > 0.1) continue; const th = 0.12 - 0.95 * h(2), far = 1900 * (0.35 + 0.65 * h(3)), k0 = (q / 0.1) ** 1.7, k1 = ((q + SHUT * (0.05 + 0.16 * h(6))) / 0.1) ** 1.7, x = o[0] - 60 + 200 * h(7), y = o[1] - 60 + 150 * h(8), c = Math.cos(th), z = Math.sin(th) + 0.18; g.globalAlpha = 0.85; g.strokeStyle = GRAIN[(h(4) * 5) | 0]; g.lineWidth = 1 + 6 * h(5) ** 6 + 2.2 * k0; g.beginPath(); g.moveTo(x + c * far * k0, y + z * far * k0); g.lineTo(x + c * far * k1, y + z * far * k1); g.stroke(); }
            for (let i = 0; i < 13; i++) { const h = (q) => h0(i, q), a = e - 0.075 - 0.05 * h(1); if (a < 0 || a > 0.5) continue; const X = 1600 * (0.30 + 0.70 * h(2) ** 0.8), Y = 900 * (0.55 + 0.45 * h(3)) + 60 * a * a * (0.5 + h(4)), r = 7 + 36 * h(5) ** 3, al = 1 - smooth(0.26, 0.5, a + 0.12 * h(6)), n = Math.round(r * 5), dir = Math.atan2(Y - o[1], X - o[0]);
                g.globalAlpha = 0.34 * al; g.fillStyle = '#2c1a20'; g.beginPath(); for (let j = 0; j < 14; j++) { const q = j / 14 * TAU, R = r * (0.55 + 0.4 * R3(j + i * 17, 215 + f.k)), u = Math.cos(q) * R * 1.35, v = Math.sin(q) * R * 0.8; g[j ? 'lineTo' : 'moveTo'](X + 2 + u * Math.cos(dir) - v * Math.sin(dir), Y + 4 + u * Math.sin(dir) + v * Math.cos(dir)); } g.closePath(); g.fill();
                for (let j = 0; j < n; j++) { const H = (q) => R3(j + i * 211 + f.k * 7, 220 + q), q = H(1) * TAU, R = r * H(2) ** 0.75 * (H(3) > 0.86 ? 2.1 : 1), u = Math.cos(q) * R * 1.35, v = Math.sin(q) * R * 0.8, w = 0.8 + 2.6 * H(4) ** 3; g.globalAlpha = al * (H(3) > 0.86 ? 0.7 : 0.95) * (H(7) < 1.2 - 2 * Math.max(0, a - 0.22) ? 1 : 0); g.fillStyle = ['#4a2e22', '#6d4728', '#8a5c36', '#b98a54'][(H(5) ** 1.3 * 4) | 0]; g.beginPath(); g.ellipse(X + u * Math.cos(dir) - v * Math.sin(dir), Y + u * Math.sin(dir) + v * Math.cos(dir), w * 1.3, w, H(6) * 3, 0, 7); g.fill(); } } }
        g.restore();
    }
    const B25 = (s) => { const q = -34 + s * VEL, [a, b] = rumble(s, 0.5), lane = 2.9, z = 3.5 - lane, e = [-0.95, 0.085, 0.50], l = [0.35, 0.20, -0.02]; return { s: q, lane, cam: W.look([q + e[0], e[1] + 0.6 * Math.abs(b), z + e[2]], [q + l[0], l[1] + b + a, z + l[2]], { mm: 30, roll: -0.05 }) }; };
    Film.add('B25', (g, s, sh, env) => {
        const { s: q, cam, lane } = B25(s), later = B25(s + SHUT).cam, b = s * BT, dogs = [runner(1, q, lane, b), runner(3, q + 2.2, 4.6, b + 0.55), runner(2, q + 1.2, 5.6, b + 0.3)], F = steps(dogs[0], s);
        race(g, env, { cam, later, t: sh.t, dogs, place: { without: ['boxes'] }, sky: { az: 74, el: 7, r: 13, beams: false }, casts: [], under: (G) => { furrows(G, cam, F.filter((f) => f.x < cam.E[0] + 9)); dogs.forEach((d) => grains(G, cam, d, sh.t, { later, side: -1, n: d.n === 1 ? 260 : 90 })); }, over: (G) => { grains(G, cam, dogs[0], sh.t, { later, side: 1, n: 420 }); onGlass(G, cam, F); } });
    });

    // ---- B28 · out of the box, from behind her head ------------------------------------------------------------------
    // One lens from the dark of the box to the whole track, 21 → 18.5 mm, over her loins, looking past her ears where she looks. It leaves later than she does, falls a length behind as she jumps, and by the second stride sits over her back again: that is the rest of the shot
    //  0      she waits low before the bars, shaking      beat 1 (B34)  the gate is thrown up (its bars go by over the lens), she is gone under it: rump, tail, her shadow
    //  1.1    2 and 3 come out at the left as fast as she      1.6  the lens has her head again: every stride it dips out of sight behind the shoulders and comes up, the ears flung out      1.6 … 3.1  3 and 4 go by half a length; the hare over there on its rail, always the same distance ahead
    // Far to near: disc › stand, far bend › hare › 4, 3, 2 › she › the sand from her hind feet › the padded walls, the gate over us
    const B28 = (() => {
        const go = 0.39, T = Moves.T.explode, D0 = 292 * W.UNIT, run = (n, s) => { const x = Stadium.box(n), a = s - go - [0, 0, 0.07, 0.03, 0.05][n], q = a - T, v = VEL * [0, 1, 1.02, 1.06, 1.10][n]; if (a <= 0) return { n, s: x.s, lane: x.lane, p: x, P: Moves.crouched(s + n), d: 0 }; if (a < T) { const P = Moves.explode(a / T), p = Moves.at(x, P); return { n, s: p.x, lane: x.lane, p, P, d: p.x - x.x }; } const d = D0 + v * q; return { ...runner(n, x.s + d, x.lane, 0.9 + q * BT * v / VEL), d }; };
        const lens = (s) => { const x = Stadium.box(1), late = 0.13 * smooth(go, go + 0.25, s) * (1 - smooth(go + 0.35, go + 1.15, s)), D = run(1, s - late), k = smooth(go + 0.1, go + 0.9, s), [a, b] = rumble(s, k), X = x.x + D.d, e = [-0.42, 0.98], l = [2.2, 0.36]; return W.look([X + lerp(-0.36, e[0], k), lerp(0.94, e[1], k) + b, x.z + 0.05 + 0.22 * k], [X + lerp(3.04, l[0], k), lerp(0.20, l[1], k) + b + a, x.z - lerp(0.22, 0.8, k)], { mm: lerp(21, 18.5, k), roll: 0.02 * Math.sin(s * 5) * k }); }; return { run, lens, go };
    })();
    Film.add('B28', (g, s, sh, env) => {
        const { go, run, lens } = B28, cam = lens(s), dogs = [1, 2, 3, 4].map((n) => run(n, s)), hs = Stadium.box(1).s - 3.4 + (s - 0.1) * VEL * 1.0 + 1.0 * smooth(1, 3, s);
        race(g, env, { cam, later: s > go ? lens(s + SHUT) : null, n: s < 1.3 ? 26 : 13, t: sh.t, dogs, place: { gate: s < go ? 0 : Stadium.thrown(s - go) }, hare: { s: hs, u: s * BT }, sky: { az: 88, el: 9, r: 10 }, under: (G) => dogs.slice(1).forEach((d) => d.u && grains(G, cam, d, sh.t, { later: lens(s + SHUT), n: 60 })), over: (G) => dogs[0].u && grains(G, cam, dogs[0], sh.t, { later: lens(s + SHUT), n: 170 }) });
    });

    // ---- B35 · the same line, another night: she is the last -----------------------------------------------------------
    // The lens of B09 again, a little closer on her at first (33 → 24 mm): it runs back before her, brakes at the line, she goes by. But this time it does not look up: it goes over to the public's rail and looks along it, down at the floor, and they go.
    //  0      2 and 3 are through already, 4's back is leaving the frame at the right; she is alone behind them, her head still turned back over her shoulder, the ears asking      beat 2.8 (1.1 s)  her nose is on the line, still looking back; no bulb, no hat
    //  1.0 … 2.0  the lens comes round over the edge of the stand      beats 2.2 … 5   one after another, never two together, the shoes turn on their heels and go into the dark, a step a beat; out of every hand the slips come down, nearly all of them with her number, and cover the floor (they are what burns in B42)
    // Far to near: the steps of the stand › the mass above them › shoes, legs, hems, canes, slips › the public's rail › the edge of the stand, the wall › the slips by the lens › 2, 4, cut by the frame › she
    // They stand under the roof, where the track's lamps do not reach: the sand's light comes up at them, a cold one from the roof draws the leather.
    const sandlight = (x, G = 1) => [{ at: [x - 1, 0.1, -3.2], color: '#ffbf78', power: 1.25 * G, reach: 9 }, { dir: [0.35, 0.9, -0.35], color: '#6f9be8', power: 0.85 }];
    // [shoe, trouser, a cane, beat they turn, how far round (radians), metres along the rail]: two by two and alone, never at one distance
    const CROWD = [['oxford', 'chalk', 0, 2.2, 2.75, 0], ['pump', 0, 0, 2.6, 2.95, 0.52], ['spectator', 'chalk', 1, 2.9, 2.5, 1.22], ['spatsWhite', 'dress', 1, 3.3, 2.95, 1.72], ['brogue', 'dress', 0, 2.8, 3.1, 2.36], ['court', 0, 0, 3.7, 2.55, 3.0], ['oxford', 'dress', 1, 3.9, 2.9, 3.42], ['spectator', 'tweed', 0, 3.4, 2.45, 4.10], ['strap', 0, 0, 4.4, 3.0, 4.66], ['spatsWhite', 'chalk', 1, 4.2, 2.6, 5.12], ['oxford', 'dress', 0, 4.9, 2.9, 5.80]];
    // a coat is cut wider than the legs in it: the same pose with thighs and knees a little further forward, for the cloth only, or a stride puts a knee through it
    const roomy = (P) => { const on = (V, F, d) => [V[0] + F[0] * d, V[1], V[2] + F[2] * d]; return { ...P, legs: P.legs.map((L) => ({ ...L, P: on(L.P, L.F, 0.045), K: on(L.K, L.F, 0.055) })) }; };
    // White spats, whose upper edge comes through a trouser on a bent leg: above the ankle they take the trouser's colour. at: a leg's point in the place
    const spat = (legs, at) => { const Q = legs.map((L) => { const a = at(L.A), k = at(L.K), d = k.map((v, i) => v - a[i]), l = Math.hypot(...d); return [a, d.map((v) => v / l)]; }); return { mirror: 1, metal: (X, Y, Z, rf, x, y, z) => { let s = 0, m = 1e9; for (const [a, d] of Q) { const u = x - a[0], v = y - a[1], w = z - a[2], r = u * u + v * v + w * w; if (r < m) { m = r; s = u * d[0] + v * d[1] + w * d[2]; } } const h = 14 * (D.hash(Math.floor(x * 900) & 4095, Math.floor((y + z) * 900) & 4095, 3) - 0.5), up = s > -0.004; rf[0] = up ? 74 : 236 + h; rf[1] = up ? 67 : 224 + h; rf[2] = up ? 60 : 196 + h; } }; };
    // Cloth above the knee, which the sand still reaches: from the hem up its light goes out, so that a trouser has a coat over it and not the night. G: how much of it there is, 0 while the lens is far and they are one dark mass
    const hemlit = (M, c, G) => { const L = rgb(c); return { ...M, metal: (X, Y, Z, o, x, y, z) => { M.metal(X, Y, Z, o, x, y, z); const t = 3.3 * G * (1 - smooth(0.92, 1.42, y)) * (0.35 + 0.65 * clamp(Z)) * (0.94 + 0.12 * D.hash(Math.floor(x * 700) & 4095, Math.floor(y * 700) & 4095, 5)); for (let n = 0; n < 3; n++) o[n] += L[n] * t; } }; };
    const leaving = (cam, res, b, x0) => () => {
        const near = smooth(1.5, 2.05, b / BT), G = lerp(0.16, 0.92, near);
        const own = {}, th = CROWD.flatMap(([kd, legs, cane, t0, by, along], i) => { const her = Shoes.HER[kd], P = Shoes.leave(b - t0, { by, pace: 0.95 + 0.2 * R3(i, 7), foot: her ? 'court' : 'man' }), X = x0 + along, Z = RAILZ - 0.34 - 0.16 * R3(i, 2), A = Math.PI / 2 + 0.3 * (R3(i, 3) - 0.5), at = { x: X, y: 0.5, z: Z, turn: A }, c = Math.cos(A), q = Math.sin(A), wx = X + P.x * c - P.z * q, wz = Z + P.x * q + P.z * c, h = 0.5 + 1.47 + 0.10 * R3(i, 6), n = 900 + i;
            const out = [...Shoes.pair(kd, P, { ...at, legs: legs || undefined, seed: i }).map((t) => { if (t.mat !== 'sh.spatW') return t; own['b1.spat' + i] ??= spat(P.legs, ([a, h, e]) => [X + a * c - e * q, 0.5 + h, Z + a * q + e * c]); return { ...t, mat: 'b1.spat' + i }; }), ...(her ? Shoes.gown(P, { ...at, hem: 0.36 + 0.08 * R3(i, 4), mat: 'sh.velvet' }) : Shoes.coat(roomy(P), { ...at, mat: 'sh.navy', hem: 0.44 + 0.09 * R3(i, 5), r: 0.088 })), ...W.put(one(n, h, 0, 9, 1, { skirt: false }), { x: wx, z: wz, ry: Math.PI / 2 - (A + (P.turn ?? 0)) })];
            // the cane: set down, left behind, brought up again, one step late
            if (cane) { const D0 = Math.hypot(P.x, P.z), k = 0.72, f = D0 / k, m = Math.floor(f), g1 = smooth(0.5, 1, f - m), foot = (m + g1) * k + 0.10, u = D0 > 0.02 ? 1 : 0, dx = u ? (wx - X) / D0 : 0, dz = u ? (wz - Z) / D0 : 0, tx = X + 0.27 + dx * foot * u, tz = Z + 0.02 + dz * foot * u, hx = wx + 0.27, hz = wz + 0.02; out.push(...W.put(Shoes.cane(), { x: tx, y: 0.5 + 0.09 * Math.sin(Math.PI * g1), z: tz, rx: Math.atan2(hz - tz, 0.86), rz: -Math.atan2(hx - tx, 0.86), ry: 0 })); }
            return out; });
        // what they had on her, out of every hand as they turn: the slips see-saw down and lie there, over those of the races before
        th.push(...W.put(Props.litter(70, { w: 7.5, d: 2.2, seed: 35 }), { x: x0 + 3, y: 0.503, z: RAILZ - 1.15 })); CROWD.forEach((c, i) => { for (const k of [0, 1, 2, 3, 4, 5]) { const e = (b - c[3] + 0.35 - 0.33 * k) / BT; if (e < 0) continue; const h = (q) => R3(i * 6 + k, q + 60), T = 0.95 + 0.5 * h(1), f = Math.min(1, e / T), y = lerp(1.42, 0.506, f), sw = (1 - f) ** 0.3 * (f > 0 ? 1 : 0), a = e * (7 + 3 * h(2)) + 6 * h(3); th.push(...W.put(Props.slip(h(4) < 0.72 ? 0 : h(4) < 0.86 ? 1 : 2, 0.3 + 0.5 * h(5)), { x: x0 + c[5] + 0.75 * (h(8) - 0.5) + 0.07 * Math.sin(a) * sw, y: y + 0.02 * Math.cos(a * 2) * sw, z: RAILZ - 0.12 - 0.62 * h(6) + 0.05 * Math.cos(a) * sw, rx: lerp(0.7 * Math.sin(a), -Math.PI / 2, f > 0.98 ? 1 : 0), ry: 6 * h(7) + e * 2 * sw, rz: 0.8 * Math.cos(a + 1) * sw })); } });
        const wool = hemlit(mass('#0a1026', '#1c2850', '#ffd9a0', cam, { hot: 0.55, low: 0.8 }), '#4a4450', near), velvet = hemlit(mass('#170a1c', '#3c1830', '#ffc9a0', cam, { hot: 0.6, low: 0.8 }), '#54222e', near);
        return dusk(W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: [...sandlight(x0 + 3, 1.15 * G), { at: [x0 + 3.4, 0.72, -4.0], color: '#ffd79a', power: 0.8 * G, reach: 4 }], sky: ['#1c3468', '#2a1c20', 0.42], mats: { ...own, ...Props.mats('deco', cam), ...Shoes.mats('deco', cam), ...cloths(cam, { hot: 0.7, low: 0.3 }), 'sh.navy': wool, 'sh.velvet': velvet } }), cam, 1.42, 0.98, [7, 11, 28], 0.9);
    };
    const B35 = (s) => {
        const T0 = 0.45, T1 = 1.2, go = (e) => (e < T0 ? e : e < T1 ? T0 + (T1 - T0) * ((x) => x - x * x * x + x * x * x * x / 2)((e - T0) / (T1 - T0)) : T0 + (T1 - T0) / 2) * VEL, x = -0.7 + go(s), her = -4.45 + s * VEL, k = smooth(1.0, 1.65, s), k2 = smooth(1.15, 2.15, s), k3 = smooth(1.9, 2.8, s), [a, b] = rumble(s, 1 - smooth(1, 1.6, s));
        const e = [0.5, 1.12, -4.25], l = [2.3, 0.62, -5.95], v = [x + 1.35, 0.8, -5.5]; return { her, cam: W.look([x + a + lerp(0, e[0], k2) + 0.35 * k3, lerp(0.55, e[1], k2) + b - 0.22 * k3, lerp(0.05, e[2], k2)], [Math.min(her + 0.2, x + 1.6), 0.62, -1.75].map((p, i) => lerp(p, lerp(v[i], [x + l[0] + 0.45 * k3, l[1], l[2]][i], k2), k)), { mm: 24 + 8 * k2 + 9 * (1 - smooth(0.25, 1.1, s)), roll: -0.03 * (1 - k) + 0.03 * k2 }) };
    };
    // Her head has stayed behind: turned to where the fence was, an ear that still asks. On the line she gives it up: it comes round, and hangs
    const back = (P, s) => { const k = 1 - 0.8 * smooth(1.30, 1.7, s), Q = Sign.glance(P, k, -1.35, { pitch: -0.25 }), up = (e, a) => [lerp(e?.[0] ?? 1, a, k), lerp(e?.[1] ?? 0.8, 0.4, k), lerp(e?.[2] ?? 0, -0.3, k), 0.05]; return { ...Q, earL: up(Q.earL, 0.1 + 0.1 * Math.sin(s * 17)), earR: up(Q.earR, 0.45 - 0.1 * Math.sin(s * 17 + 1)) }; };
    Film.add('B35', (g, s, sh, env) => {
        const { her, cam } = B35(s), later = B35(s + SHUT).cam, b = s * BT, u = b - 0.11;
        const dogs = [runner(1, her, 4.95, u, { P: back(Moves.heavy(u, { stride: STEP, tongue: 0.5 }), s) }), runner(4, her + 1.75 + 0.5 * s, 5.95, b + 0.35), runner(2, her + 2.5 + 0.8 * s, 6.5, b + 0.8), runner(3, her + 4.0 + 0.4 * s, 5.3, b + 0.1)];
        race(g, env, { cam, later: s < 2.0 ? later : null, t: sh.t, dogs, set: [hats(cam, env.k, { from: -18, to: 24, glow: 0.5, jump: () => 0, skip: (x) => x > 9.2 && x < 16.2, look: (x) => 0.5 * smooth(0.8, 1.5, s) }), leaving(cam, env.k, b, 9.5)], place: { pack: her + 2.6 }, sky: { ...LINE, disc: 'white' }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 60 })),
            // slips that come down close to the glass, out of its sharpness
            over: (G) => { for (let i = 0; i < 7; i++) { const h = (q) => R3(i, q + 130), e = s - 1.5 - 0.17 * i; if (e < 0) continue; const w = Math.sin(e * (5 + 2 * h(1)) + 6 * h(2)), z = -4.0 - 0.45 * h(3), H = W.shoot(W.put(Props.slip(i % 5 === 3 ? 1 : 0, 3 * h(4)), { x: cam.E[0] + 0.28 + 0.75 * h(5) + 0.05 * w, y: 1.12 - 0.95 * e * (0.8 + 0.4 * h(6)), z, rx: 0.8 * w, ry: 6 * h(7) + 2 * e, rz: 0.7 * Math.cos(e * 6 + i) }), cam, { style: 'deco', res: env.k * 0.5, lamps: sandlight(cam.E[0] + 1, 1.2), sky: UNDER, mats: Props.mats('deco', cam) }); if (!H) continue; G.save(); G.filter = `blur(${5 * env.k}px)`; H.put(G, 0.92); G.restore(); } } });
    });

    // ---- the leap: one place, one lens, one moment for B41, B42 and C01 ------------------------------------------------
    // tau: seconds of the blow itself (0: her paws are on the hare's back). Everything hangs on it: her drawing, the hare's bend, the arm, the wires in the air.
    const LEAP = (() => {
        const U = W.UNIT, TURN = 0.62, S0 = 13.35, s = (q) => S0 + (q < 0 ? q * 9 : 0.95 * (1 - Math.exp(-q / 0.17))), rail = (q) => Props.onRail(Stadium.track(s(q), Stadium.HARE));
        const bend = (q) => smooth(-0.005, 0.2, q), snap = (q) => 0.55 * smooth(0.28, 0.62, q);
        const film = Moves.film('her', [
            [0, { y: 262, x: -26, back: [-0.10, -0.12, -0.10], neck: [-0.18, -0.25], nose: -0.42, jaw: 0.7, ears: [1.1, 0.9], fr: { x: 346, y: 262, z: 20, paw: 0.35 }, fl: { x: 318, y: 262, z: 20, paw: 0.2, bend: 0.1 }, hr: { x: -34, y: 300, z: 18, paw: -1.7 }, hl: { x: 6, y: 292, z: 18, paw: -1.8 }, tail: [[0.55, 0], [0.2, 0], [0.16, 0], [0.14, 0], [0.12, 0]] }],
            [0.04, { y: 258, x: -20, back: [-0.18, -0.16, -0.12], neck: [-0.26, -0.40], nose: -0.60, jaw: 1.0, fr: { x: 348, y: 258, paw: 0.3 }, fl: { x: 316, y: 258, paw: 0.2 }, hr: { x: -40, y: 316 }, hl: { x: 8, y: 306 } }],
            [0.12, { y: 246, x: -6, back: [-0.34, -0.28, -0.18], neck: [-0.44, -0.66], nose: -0.86, jaw: 1.05, fr: { x: 352, y: 244, bend: 0.1 }, fl: { x: 322, y: 250, bend: 0.1 }, hr: { x: -34, y: 344 }, hl: { x: 20, y: 330 }, tail: [[0.9, 0], [0.3, 0], [0.22, 0], [0.16, 0], [0.1, 0]] }],
            [0.24, { y: 238, x: 2, back: [-0.48, -0.38, -0.24], neck: [-0.56, -0.86], nose: -0.98, jaw: 0.95, fr: { x: 356, y: 232, bend: 0.1, z: 26 }, fl: { x: 326, y: 246, bend: 0.1 }, hr: { x: -20, y: 372, paw: -1.7 }, hl: { x: 34, y: 352, paw: -1.8 } }],
            [0.47, { y: 232, x: 8, back: [-0.54, -0.42, -0.26], neck: [-0.62, -0.94], nose: -1.0, jaw: 0.85, fr: { x: 356, y: 230 }, fl: { x: 324, y: 242 }, hr: { x: -6, y: 382, paw: -1.6 }, hl: { x: 40, y: 366, paw: -1.7 }, tail: [[1.1, 0], [0.24, 0], [0.16, 0], [0.1, 0], [0.05, 0]] }],
            [0.5, { y: 217, x: 20, back: [-0.68, -0.48, -0.26], neck: [-1.1, -1.5], nose: -1.05, jaw: 0.3, fr: { x: 344, y: 232 }, fl: { x: 312, y: 232 }, hr: { x: 40, y: 404, paw: -1.5 }, hl: { x: 4, y: 446, paw: -1.7 }, tail: [[1.0, 0], [0.1, 0], [0, 0], [-0.1, 0], [-0.1, 0]] }],
            [0.7, { y: 214, x: 24, back: [-0.62, -0.42, -0.2], hr: { x: 58, y: 380, paw: -1.4 }, hl: { x: 20, y: 428, paw: -1.6 } }]], { late: 0.03 });
        const her = (q) => { const S = film(clamp(q + 0.04, 0, 0.7)), r = Stadium.track(s(q), Stadium.HARE), ax = (330 - 205) * U, p = { x: r.x - 0.05 - ax * Math.cos(TURN), y: 0, z: r.z - ax * Math.sin(TURN), turn: TURN }; return { S, P: { ...Moves.pose(S), muzzle: 0 }, p }; };
        // the wire muzzle breaks at tau 0, off her face as it was on it then
        const wires = () => once('leap-wires', () => { const h = her(0); return Rig.muzzleBits({ ...h.P, muzzle: true }, h.p); }), hareAt = (q) => ({ run: 0.1, roll: s(q), bend: bend(q), snap: snap(q) }), stump = (q) => W.app(W.tf(rail(q)), [0.005, 0.245, 0.10]);
        const pieces = (q) => (q <= 0.05 ? [] : [...Props.bits(q - 0.05, { at: W.app(W.tf(rail(0.02)), Props.hareSpots(hareAt(0.02)).back), n: 26, v: [2.4, 2.7, -0.8], spread: 2.0, seed: 41, floor: 0 }), ...(q > 0.28 ? Props.bits(q - 0.28, { at: stump(0.28), n: 16, v: [1.0, 1.0, 0.9], spread: 1.9, seed: 7, floor: 0 }) : [])]);
        // what is left of the lead: it trails, is thrown forward over her when she stops, and hangs a little in the air
        const stub = (q, C) => { const a = lerp(2.75, 0.75, smooth(0.02, 0.5, q)), c = Math.cos(TURN), z = Math.sin(TURN), P = [C.ring]; let d = a; for (let i = 0; i < 16; i++) { const e = i / 15; d = a + 0.9 * e * Math.sin(q * 9 + e * 3) + (1 - smooth(0.02, 0.5, q)) * 0.3 * e; const l = P[i], st = 0.024; P.push([l[0] + st * Math.cos(d) * c + 0.004 * e, l[1] + st * Math.sin(d), l[2] + st * Math.cos(d) * z + 0.010 * Math.sin(e * 5 + q * 6)]); } return P; };
        return { s, rail, bend, snap, her, wires, hareAt, pieces, stub, stump, TURN };
    })();
    const MOT = Stadium.MOTOR, onMotor = (p) => [MOT[0] + p[0], MOT[1] + p[1], MOT[2] + p[2]];
    // The lens of the leap. k: 0 as she strikes … 1 the picture that C01 takes over
    const leapCam = (k = 1) => W.look([lerp(14.05, 14.30, k), 0.56, lerp(-1.45, -1.80, k)], [lerp(13.72, 13.98, k), lerp(1.30, 1.25, k), -4.2], { mm: 31 });
    // The deco picture taken by firelight: darks go to a red brown, middles to orange, lights to yellow; from the foot of the frame up. k: 0 … 1
    const EMBER = [[0, 26, 8, 16], [0.22, 92, 26, 18], [0.48, 214, 84, 22], [0.74, 255, 172, 62], [1, 255, 240, 190]];
    function ember(g, k) {
        const c = g.canvas, im = g.getImageData(0, 0, c.width, c.height), O = im.data, T = Array.from({ length: 256 }, (_, i) => { const v = i / 255, j = Math.max(1, EMBER.findIndex((e) => e[0] >= v)), a = EMBER[j - 1], b = EMBER[j], u = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((q) => lerp(a[q], b[q], u)); });
        for (let y = 0, i = 0; y < c.height; y++) { const v = y / c.height, a = clamp(k * lerp(0.62, 1.25, v)); for (let x = 0; x < c.width; x++, i += 4) { const l = Math.min(255, (0.36 * O[i] + 0.52 * O[i + 1] + 0.12 * O[i + 2]) * (1 + 0.55 * a * v)) | 0, t = T[l]; for (let q = 0; q < 3; q++) O[i + q] = lerp(O[i + q], t[q], a); } }
        g.putImageData(im, 0, 0);
    }
    // THE PICTURE, in a style. q: the blow's own seconds (Film.shared.leapEnd: the one that stands at the cut to C); o: { cam, t, place, sky, orange: 0 … 1 how much of it the fire below has taken, fire: { a, b: how far the blue flame has run each way 0 … 1 }, hot: the hare's heat, figures: 1 only the hare, her and what flies, on the layers o.layers and the place o.S, muzzled }
    function leap(g, env, st, q, o = {}) {
        const cam = o.cam ?? leapCam(1), res = env.k, t = o.t ?? Song.at.flight, cel = st === 'cel', h = LEAP.her(q), P = q < 0 ? { ...h.P, muzzle: true } : h.P, H0 = LEAP.hareAt(q), or = o.orange ?? 0, C = Props.collar(P, h.p, { ring: 0.2, pull: [Math.cos(LEAP.TURN) * -0.4, 0.8, 0.2] }), hare = W.put(Props.hare({ ...H0, hot: o.hot }), LEAP.rail(q));
        const low = onMotor([0.25, 0.25, 0.30]), add = [{ at: [cam.E[0] - 1.0, 0.45, cam.E[2] - 0.2], color: cel ? '#ffb070' : '#ffe2b0', power: cel ? 0.5 : 0.5, reach: 3.4 }, ...(or ? [{ at: low, color: '#ff7a1e', power: 5 * or, reach: 2.4 }] : []), ...(o.lamps ?? [])];
        let S = o.S, L = o.layers;
        if (!o.figures) {
            S = Stadium.place({ paint: cel ? 'cel' : undefined, cam, res, t, beats: Song.beats(t), pool: [13.6, 6.2, 5, 5, 3.2, 0.9], without: ['motor'], wild: 0, ...(cel ? { burn: 0.6 } : {}), ...o.place }); if (cel) { Stadium.skyCel(g, cam, t, o.sky ?? {}); Blaze.fires(g, cam, S.fires, t, { res, when: 'back', smoke: 0 }); } else Stadium.sky(g, cam, t, o.sky ?? { az: 25, el: 12, r: 10 });
            let A = Stadium.shoot(S, cel ? {} : { fine: 1 }); const M = W.shoot([...W.put(Props.motor(), { x: MOT[0], y: MOT[1], z: MOT[2] }), ...(o.wire ?? [])], cam, { style: st, res, lamps: [...S.lamps, ...add.slice(1)], sky: S.sky, mats: Props.mats(st, cam) }); A = join(A, M); if (o.paper) A = join(A, o.paper([...S.lamps, ...add.slice(1)], S.sky)); if (!cel) A = join(A, hats(cam, res, { from: 6, to: 22, x: 13.6, rows: 3, jump: (x) => 0.25 + 0.2 * Math.sin(x * 7), skip: (x) => x > 11.9 && x < 16.6, look: (x) => clamp((x - 13.8) * 0.12, -0.6, 0.6) })()); if (o.later) A = Stadium.rush(A, o.later, { most: 90, n: 13 }); A.put(g); L = [A];
            Stadium.shade(g, S, A, [...W.body(P, h.p), ...hare], cel ? 0.7 : 0.86); if (cel) Blaze.fires(g, cam, S.fires, t, { res, when: 'front', smoke: 0, layers: [A] });
        }
        const lit = { res, lamps: [...S.lamps, ...add], sky: S.sky }, K = { cam, S, L }; o.below?.(g, K);
        const mats = Props.mats(st, cam, { hot: o.hot, world: { run: [1, 0], disc: { dir: aim(24, 11), r: 0.25 }, dogs: Props.shapes([{ P, place: h.p }], 1.2) } }), HL = W.shoot(hare, cam, { style: st, ...lit, mats }); if (HL) { W.veil(HL, L); HL.put(g); }
        const D = W.hound(g, cam, h.p, P, { style: st, ...lit, cap: true, behind: [...L, HL].filter(Boolean), ...{} }), skin = D && Props.skinLayer(D), front = D && Props.skinLayer(D, -9), all = [...L, HL].filter(Boolean);
        const CL = W.shoot([...C.things, ...Props.lead(null, null, { half: 'b', P: LEAP.stub(q, C) })], cam, { style: st, ...lit, mats }); if (CL) W.veil(CL, [skin, ...all]).put(g);
        // What flies goes behind her (front: her, as if she were at the lens): a wire or a plate across her coat is read as a cut, a blade in her. Only while the muzzle opens (its first three drawings) are its wires before her face
        const fly = o.still ? [] : LEAP.pieces(q); if (fly.length) W.veil(W.shoot(fly, cam, { style: st, ...lit, mats }), [front, ...all])?.put(g); if (q >= 0 && !o.still) { const w = W.shoot(Rig.burst(LEAP.wires(), Math.max(0.004, q), { drift: [2.0, 0.9, 0.9], power: 1.25, floor: 0, seed: 41 }), cam, { style: st, ...lit, mats: Rig.BITS }); if (w) W.veil(w, [q < 0.10 ? skin : front, ...all]).put(g); }
        o.over?.(g, { ...K, skin, front, all, S }); if (!cel && !o.figures) Stadium.halos(g, S, [...all]);
        if (or && !cel) ember(g, or); K.all = all;
        return K;
    }
    // how the blow's own time runs: B41 opens on the drawing in which she is down on it, runs five frames as it is, then the film winds down; B42 at a twenty-fifth
    // THE LIVE CABLE. It goes from the winch's bed up to the arm that carries the hare. The arm snaps and it is torn out of it: 5 cm of bare copper on the end of a metre and a half that has the current in it.
    // u: seconds since the arm cracked (B41's 0.39; it goes on through B42 at the pace of the eye, not of the blow)
    const CRACK = 0.39, SLIP = [15.30, 0.012, -4.50], WIRE = (() => {
        const FOOT = onMotor([0.62, 0.095, 0.30]), LONG = 1.62, B3 = (P, t) => [0, 1, 2].map((i) => { const m = 1 - t; return m * m * m * P[0][i] + 3 * m * m * t * P[1][i] + 3 * m * t * t * P[2][i] + t * t * t * P[3][i]; });
        // where its end is: [u, x, y, z]
        const W0 = [[0.10, 14.72, 0.82, -3.94], [0.26, 15.02, 1.30, -3.86], [0.55, 15.14, 1.52, -3.82], [0.95, 14.98, 1.50, -3.80], [1.30, 14.78, 1.22, -3.84], [1.55, 15.02, 0.72, -4.05], [1.78, 15.34, 0.26, -4.36], [1.90, SLIP[0] + 0.05, 0.022, SLIP[2] + 0.02], [2.02, 15.40, 0.12, -4.40], [2.20, 15.46, 0.10, -4.36], [2.34, 15.47, 0.018, -4.35], [9, 15.47, 0.018, -4.35]];
        const tip = (u, arm) => { if (u <= 0) return arm; const K = [[0, ...arm], ...W0]; let i = 0; while (i < K.length - 2 && K[i + 1][0] < u) i++; const at = (j) => K[Math.max(0, Math.min(K.length - 1, j))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = (u - b[0]) / (c[0] - b[0]), h = c[0] - b[0]; return [1, 2, 3].map((n) => { const m0 = (c[n] - a[n]) / Math.max(1e-6, c[0] - a[0]) * h, m1 = (d[n] - b[n]) / Math.max(1e-6, d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t, hit = c[0] === 1.90 || b[0] === 1.90; return hit ? lerp(b[n], c[n], c[0] === 1.90 ? t : 1 - (1 - t) ** 2) : (2 * t3 - 3 * t2 + 1) * b[n] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[n] + (t3 - t2) * m1; }); };
        // its whole length, always the same: what the end does not need is in the bow it makes, and the blow runs along it as a wave
        const line = (u, arm) => { const E = tip(u, arm), L = tip(u - 0.05, arm), D = E.map((v, i) => v - FOOT[i]), d = Math.hypot(...D), low = smooth(1.6, 1.9, u), v = [0, 1, 2].map((i) => (E[i] - L[i])), n = 40, mk = (k) => { const P = [FOOT, [FOOT[0] + 0.30 * k, FOOT[1] + lerp(0.55, 0.16, low) * k, FOOT[2] + 0.34 * k], [E[0] + (0.10 - 3 * v[0]) * k, E[1] + lerp(-0.42, 0.24, low) * k, E[2] + (0.22 - 2 * v[2]) * k], E], Q = Array.from({ length: n + 1 }, (_, i) => B3(P, i / n)); let l = 0; for (let i = 1; i <= n; i++) l += Math.hypot(...Q[i].map((x, j) => x - Q[i - 1][j])); return [Q, l]; }; let a = 0.05, b = 5; const want = Math.max(d * 1.02, u <= 0 ? 0.9 : LONG); for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (mk(m)[1] > want) b = m; else a = m; }
            const Q = mk(a)[0], amp = u <= 0 ? 0 : 0.05 * Math.exp(-Math.abs(u - 0.35) * 1.4) + 0.035 * Math.exp(-(((u - 1.5) / 0.3) ** 2)); return Q.map((p, i) => { const e = i / n, w = amp * Math.sin(Math.PI * e) * Math.sin(e * 9 - u * 21); return [p[0] + w, Math.max(0.010, p[1] + 0.6 * w), p[2] + 0.5 * w]; }); };
        const things = (u, arm) => { const P = line(u, arm), n = P.length - 1, d = P[n].map((v, i) => v - P[n - 1][i]), l = Math.hypot(...d) || 1, e = d.map((v) => v / l), out = [...W.tube(P, 0.0098, 'pr.clothR', { n: 12 }), ...W.tube([P[n - 1], P[n], P[n].map((v, i) => v + 0.012 * e[i])], 0.0078, 'pr.rubber', { n: 12 })]; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.0015 + 0.0042 * Math.sqrt(i / 11), open = 1 + 2.6 * smooth(0, 0.05, u) * R3(i, 71), o = [r * Math.cos(a), r * Math.sin(a), r * Math.sin(a + 1)]; out.push(...W.tube([0, 0.5, 1].map((k) => P[n].map((v, j) => v + (0.010 + (0.030 + 0.022 * R3(i, 72)) * k) * e[j] + o[j] * (1 + (open - 1) * k * k))), 0.0011, 'pr.copper', { n: 5 })); } return out; };
        return { tip, line, things, end: (u, arm) => { const P = line(u, arm), n = P.length - 1, d = P[n].map((v, i) => v - P[n - 1][i]), l = Math.hypot(...d) || 1; return P[n].map((v, i) => v + 0.045 * d[i] / l); } };
    })();
    // The bare end, white hot: a star that shakes, a light on what is near, sparks that it lets go all the way
    const hot = (u) => 0.72 + 0.28 * Math.sin(u * 71) * Math.sin(u * 43 + 1), tipLamp = (p, u, k = 1) => ({ at: [p[0], p[1] + 0.03, p[2] + 0.07], color: '#bcd4ff', power: 2.2 * k * hot(u), reach: 0.9 });
    function tipFire(G, K, env, s, u0, arm, k = 1) { const u = s + u0, p = WIRE.end(u, arm(s)), c = K.cam.at(...p), O = { res: env.k, layers: K.all, style: 'deco', ones: 1 }; if (k > 0.01) { W.glow(G, K.cam, p, 0.16, '#a9c8ff', 0.8 * k * hot(u), K.all); Blaze.glint(G, c[0], c[1], 0.075 * K.cam.f / c[2] * (0.6 + 0.6 * hot(u)), 0.95 * k); Blaze.sparks(G, K.cam, { at: (q) => WIRE.end(q + u0, arm(q)), kind: 'spark', rate: 110 * k, v: 0.9, dir: [0, 0.4, 0.2], cone: 2.6, size: 0.42, life: 0.45, floor: 0.01, from: -u0 + 0.02, carry: 0.25, seed: 17 }, s, O); } }
    const F41 = Math.ceil(Song.at.hit * 24 - 1e-6) / 24 - Song.at.hit, TAU41 = (s) => { const x = s - F41 - 0.002; return x < 0 ? x : x < 0.22 ? x : 0.22 + 0.10 * (x - 0.22) + 0.09 * (1 - Math.exp(-(x - 0.22) / 0.10)); }, L41 = 28.6 / 24, TAU42 = (s) => TAU41(L41) + 0.10 * 0.35 * (1 - Math.exp(-s / 0.35)) + 0.036 * s;

    // ---- B41 · HIT -------------------------------------------------------------------------------------------------------
    // Exposure, in frames:  0  she is on it: both fore paws and the chest down on its back, the muzzle still whole; nothing else, the dark behind them      1  the same, a hand deeper: the back gives, the wires of the muzzle start apart; a glint between paw and chrome
    //  2 … 7  the light takes it, from behind them: the star, the ear off, the wires in the air: her mouth is free, and open      9 (0.39 s)  the arm cracks, a second, cold light: the cable is torn out of it and flies up at the right, spitting      10 …  the film winds down
    // How she lies on it: one fore leg on its neck, the other over its back, straight, her weight on them; the hind legs still in the air behind her, one stretched, one folded; the head over the hare's, clear against the dark.
    // Far to near: roof › hats, windows › the public's rail › the star › the motor, the cable › the hare › she › what flies › sparks
    Film.add('B41', (g, s, sh, env) => {
        const q = TAU41(s), n = Math.round((s - F41) * 24), sk = Math.exp(-s * 9) * 0.05, k = smooth(0, 1.1, s), cam0 = leapCam(k), E = cam0.E, cam = W.look([E[0] + sk * Math.sin(s * 90), E[1] + sk * Math.cos(s * 77), E[2]], [lerp(13.72, 13.98, k) + sk * Math.sin(s * 81 + 2), lerp(1.30, 1.25, k) + sk * Math.cos(s * 95), -4.2], { mm: 31 }), hit = W.app(W.tf(LEAP.rail(0)), Props.hareSpots(LEAP.hareAt(0.01)).back), crack = LEAP.stump(q), c = s - CRACK, arm = (s) => LEAP.stump(Math.max(0, TAU41(s)));
        leap(g, env, 'deco', q, { cam, t: sh.t, wire: WIRE.things(c, arm(s)), lamps: [...(c > 0 ? [tipLamp(WIRE.end(c, arm(s)), c)] : []), ...(n >= 2 && n < 7 ? [{ at: [hit[0] - 0.1, hit[1] + 0.1, hit[2] - 0.45], color: '#ffc46a', power: 1.1 * Math.exp(-(n - 2) * 0.4), reach: 1.4 }] : []), ...(c >= 0 && c < 0.2 ? [{ at: [crack[0], crack[1], crack[2] + 0.2], color: '#cfe0ff', power: 3 * (1 - c / 0.2), reach: 1.4 }] : [])],
            below: (G) => { if (n >= 2) Blaze.nova(G, cam, { at: [hit[0], hit[1], hit[2] - 0.3], r: 1.15, seed: 41, sparks: 0, chrome: 0 }, s - F41 - 2 / 24 + 1e-4, { res: env.k }); }, over: (G, K) => { if (n >= 0 && n < 3) { const c = cam.at(hit[0] + 0.30, hit[1] + 0.05, hit[2] + 0.1); Blaze.glint(G, c[0], c[1], [70, 130, 60][n], [0.75, 1, 0.5][n]); } Blaze.sparks(G, cam, { at: hit, kind: 'spark', n: 80, t0: F41 + 2 / 24, v: 5, dir: [0.7, 0.7, 0.4], cone: 1.2, size: 0.62, life: 0.5, floor: 0 }, s, { res: env.k, layers: [...K.L, K.front] }); if (c > -0.01) Blaze.sparks(G, cam, { at: crack, kind: 'spark', n: 46, t0: 0.39, v: 3.4, dir: [0.4, 0.8, 0.5], cone: 1.1, size: 0.5, life: 0.4, floor: 0 }, s, { res: env.k, layers: [...K.L, K.front] }); if (c > 0) tipFire(G, K, env, s, -CRACK, arm); if (c >= 0 && c < 0.17) { W.glow(G, cam, [crack[0], crack[1], crack[2] + 0.05], 0.42, '#9fc0ff', 0.9 * Math.exp(-c * 9), []); W.glow(G, cam, crack, 0.13, '#ffffff', 0.9 * Math.exp(-c * 9), []); } } });
        paper(g, env);
    });

    // ---- B42 · THE CABLE, THE PAPER -----------------------------------------------------------------------------------------
    // The blow goes on at a twenty-fifth of its pace; the cable and the fire at their own.
    //  0 … 0.5     the picture of B41: she and the hare go on by a hair, plates and wires turn; at the right the live cable, high, its bare end white hot, letting go a rain of sparks: it swings over (its one whip)
    //  0.5 … 1.06  it comes down, and the lens with it, over the hare's rail, into the corner between the rail and the wall: a carpet of betting slips, nearly all with her number
    //  1.10        the end strikes the paper: a flash, a hundred and fifty sparks that jump and roll; it recoils, twitches, strikes once more (1.5) and dies (1.9 … 2.15)
    //  1.22 … 1.7  on ONE slip, a «1», a brown spot; an orange line opens it, black inside      1.66  the first flame
    //  1.85 … 2.5  the fire runs along the slips to the foot of the stand, those it comes near curl; the lens looks up the wall after it      2.35 …  it takes the floor above, where the people were
    //  2.45 … 3.36 the lens is pushed back to where it stood; the fire grows from the right to the left, everything turns orange; the last drawing is C01's first
    // While the lens is down (0.84 … 2.80, both ends inside a sweep) the plates and wires that hang in the air are left out: they would hang before the slips
    // Far to near: hats › windows › the fire behind the public's rail › the rail › the motor, the wire › the slips, their fire › the hare's rail › the hare › she › what flies › the sparks
    const LAND = 1.10, U42 = L41 - CRACK;   // the bare end is on the paper at LAND: its own second 1.90
    const HERO = [15.23, -4.47];            // the slip that takes: hers, a «1»
    // The way the fire goes over the slips: from that one to the foot of the wall, and along it, both ways. how far a place is from its start, as fire counts: along the way 1, away from it 2.4
    const WAY = [[HERO, [15.13, -4.66], 0], [[15.13, -4.66], [15.02, -4.95], 0.215], [[15.02, -4.95], [14.2, -4.97], 0.525], [[15.02, -4.95], [15.9, -4.97], 0.60]], n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(R3(i + j * 57, 91), R3(i + 1 + j * 57, 91), a), lerp(R3(i + j * 57 + 57, 91), R3(i + 58 + j * 57, 91), a), b); };
    const fireAt = (x, z) => { let m = 9; for (const [a, b, l0] of WAY) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (L * L)); m = Math.min(m, l0 + t * L + 2.4 * Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; }, onWay = (d) => { const W2 = d < 0.215 ? WAY[0] : d < 0.525 ? WAY[1] : null; if (!W2) return null; const L = Math.hypot(W2[1][0] - W2[0][0], W2[1][1] - W2[0][1]), t = (d - W2[2]) / L; return [lerp(W2[0][0], W2[1][0], t), lerp(W2[0][1], W2[1][1], t)]; };
    // how far it has got, metres of that way, s seconds into the shot: a spot that glows, a hole, then it runs
    const REACH = (s) => (s < 1.22 ? -1 : 0.004 + 0.030 * smooth(1.22, 1.62, s) + 0.05 * smooth(1.6, 1.95, s) + 0.62 * smooth(1.85, 2.75, s) ** 1.3 + 0.9 * smooth(2.55, 3.5, s) ** 1.5);
    // THE SLIPS: those that fell from every hand in B35, blown over the edge of the stand and trodden into the corner under it. Each is a sheet of its own; what the heat reaches curls
    const SLIPS = Array.from({ length: 150 }, (_, i) => { const h = (q) => R3(i, q + 160), wall = i % 3 === 0; return { x: lerp(14.80, 16.25, h(1)), z: wall ? lerp(-4.97, -4.78, h(2)) : lerp(-4.90, -4.02, h(2) ** 0.9), y: 0.006 + 0.0011 * (i % 14) + (wall ? 0.05 * h(3) ** 2 : 0), ry: h(4) * TAU, rx: -Math.PI / 2 + 0.16 * (h(5) - 0.5), k: h(6) < 0.7 ? 0 : h(6) < 0.85 ? 1 : 2, c: 0.4 + 2.4 * h(7) ** 2 }; }).filter((p) => Math.hypot(p.x - HERO[0], p.z - HERO[1]) > 0.13).concat([{ x: HERO[0], z: HERO[1], y: 0.026, ry: 0.42, rx: -Math.PI / 2 + 0.06, k: 0, c: 0.9 }, { x: 15.40, z: -4.60, y: 0.023, ry: -0.5, rx: -Math.PI / 2, k: 0, c: 1.6 }, { x: 15.07, z: -4.55, y: 0.022, ry: 1.0, rx: -Math.PI / 2, k: 1, c: 1.2 }]);
    // They lie under the edge of the stand, where the track's lamps hardly come: what lights them is the wire, then the fire
    const carpet = (cam, res, s) => (lamps, sky) => {
        const R0 = REACH(s), th = SLIPS.flatMap((p) => { const heat = R0 < 0 ? 0 : smooth(-0.02, 0.10, R0 - fireAt(p.x, p.z) + 0.05), gone = R0 - fireAt(p.x, p.z) > 0.42; return gone ? [] : W.put(Props.slip(p.k, p.c + 9 * heat), { x: p.x, y: p.y + 0.012 * heat, z: p.z, rx: p.rx, ry: p.ry }); }), dim = lamps.map((l) => (l.dir ? { ...l, power: (l.power ?? 1) * 0.42 } : l)), H = W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: dim, sky: [sky[0], sky[1], (sky[2] ?? 0.3) * 0.55], mats: Props.mats('deco', cam) }); if (!H || R0 < 0) return H;
        // what the fire has done to it, by the place of every point: paper · tan · brown · an orange line · a white one · black, veins of ember in it · nothing
        const A = H.c.getContext('2d', { willReadFrequently: true }), im = A.getImageData(0, 0, H.w, H.h), O = im.data, R = cam.R, tw = Math.floor(s * 12); for (let y = 0, i = 0; y < H.h; y++) for (let x = 0; x < H.w; x++, i++) { const j = i * 4; if (!O[j + 3]) continue; const z = H.D[i], a = (H.box[0] + (x + 0.5) / H.res - cam.X) / cam.f * z, b = -(H.box[1] + (y + 0.5) / H.res - cam.Y) / cam.f * z, X = cam.E[0] + R[0] * a + R[3] * b - R[6] * z, Z = cam.E[2] + R[2] * a + R[5] * b - R[8] * z, n = n2(X * 34, Z * 34), v = fireAt(X, Z) - R0 + 0.030 * (n - 0.5) + 0.016 * (n2(X * 120, Z * 120) - 0.5); if (v > 0.075) continue; const c = [O[j], O[j + 1], O[j + 2]]; let t;
            if (v < -0.16 - 0.1 * n) { O[j + 3] = 0; H.A[i] = 0; continue; } if (v < -0.006) t = n2(X * 210 + tw, Z * 210) > 0.80 && v > -0.08 ? [255, 104, 24] : [24 + 26 * n, 15 + 14 * n, 18 + 12 * n]; else if (v < 0.0015) t = [255, 246, 204]; else if (v < 0.006) t = [255, 168, 44]; else if (v < 0.013) t = [120, 38, 14]; else { const k = smooth(0.013, 0.075, v), l = (c[0] + c[1] + c[2]) / 765; t = [lerp(96 * l + 40, c[0], k), lerp(48 * l + 16, c[1], k), lerp(20 * l + 6, c[2], k)]; } O[j] = t[0]; O[j + 1] = t[1]; O[j + 2] = t[2]; }
        A.putImageData(im, 0, 0); return H;
    };
    // The small flames that run along it, and those they become. In the last drawing they are the two fires C01 finds there: on the apron behind the public's rail, and at the motor's foot (`foot` in film/c1.js has its measures)
    const LASTF = 3727 / 24 - Song.at.stop2, GROW = (s) => smooth(2.35, 3.42, s);
    const lines = (s) => { const R0 = REACH(s), out = 1 - smooth(3.2, 3.44, s); if (s < 1.66) return []; const F = [], end = Math.min(R0, 0.52), from = clamp(R0 - 0.34, 0, 0.30), P = Array.from({ length: 13 }, (_, i) => onWay(lerp(from, end, i / 12))).filter(Boolean).map(([x, z]) => [x, 0.018, z]); F.push({ edge: P, at: P[P.length - 1], w: 0.3, d: 0.04, h: 0.05 + 0.09 * smooth(1.7, 2.0, s) + 0.30 * smooth(1.95, 2.7, s), seed: 42, k: smooth(1.66, 1.8, s) * out, rows: 1.5, fat: 1.35 }); if (R0 > 0.56) { const w = Math.min(0.8, R0 - 0.525); F.push({ edge: Array.from({ length: 15 }, (_, i) => [15.02 + lerp(-w, w, i / 14), 0.03, -4.94]), at: [15.02, 0.03, -4.94], w: 2 * w, d: 0.05, h: 0.20 + 0.75 * smooth(2.35, 3.1, s), seed: 71, k: out, rows: 1.7, fat: 1.2 }); } return F; };
    const BEDS = (s) => { const k = GROW(s), u = smooth(2.75, 3.42, s); return { far: k < 0.3 ? [] : [{ at: [MOT[0] + lerp(0.95, 0.4, u), 0.50, RAILZ - 0.42], w: lerp(0.7, 3.4, u), d: 0.5, h: 0.10 + 0.62 * smooth(0.3, 1, k), seed: 77, k: Math.min(1, 2 * clamp(k - 0.3)) }], near: u <= 0 ? [] : [{ at: [lerp(SLIP[0], MOT[0] + 0.2, u), 0.07, lerp(SLIP[2], MOT[2] + 0.2, u)], w: lerp(0.5, 2.1, u), d: 0.2, h: lerp(0.35, 1.27, u), seed: 42, k: Math.min(1, u * 4) }] }; };
    const bed = (G, K, s, env, st, side) => { const F = BEDS(s)[side], t = 40 + s, O = { res: env.k, layers: side === 'far' ? K.L : K.all, ...(st === 'deco' ? { style: st } : {}), soot: 0 }; if (F.length) Blaze.fire(G, K.cam, F, t, O); if (side === 'near' && s < 3.45 && st === 'deco') { const f = lines(s); if (f.length) Blaze.fire(G, K.cam, f, t, { ...O, ones: 1, ground: 0 }); } if (side === 'near' && s > 1.9) Blaze.sparks(G, K.cam, { at: s < 2.6 ? [15.05, 0.1, -4.7] : [MOT[0] + 0.6, 0.27, MOT[2] + 0.2], kind: 'ember', rate: 8 + 18 * GROW(s), v: 1.1, w: 1.0, d: 0.3, life: 1.5, size: 0.010, seed: 5 }, t, O); };
    // down there it is night: away from the light the picture goes into the dark
    function gutter(G, cam, at, k, r) { if (k <= 0.01) return; const c = cam.at(...at), R = r * cam.f / c[2], Q = G.createRadialGradient(c[0], c[1], R * 0.12, c[0], c[1], R); Q.addColorStop(0, 'rgba(255,255,255,1)'); for (const [o, a] of [[0.3, 0.86], [0.6, 0.5], [1, 0.26]]) Q.addColorStop(o, `rgba(${[255 * lerp(a, 1, a) * lerp(1, 0.82, 1 - a), 255 * lerp(a, 1, a) * lerp(1, 0.9, 1 - a), 255 * lerp(a, 1, a)].map((v) => v | 0)},1)`); G.save(); G.globalCompositeOperation = 'multiply'; G.globalAlpha = k; G.fillStyle = Q; G.fillRect(-60, -60, 1720, 1020); G.restore(); }
    // The lens. The picture of B41, then down with the bare end over the hare's rail to the slips; it goes a hand along with the fire, looks up the wall with it, and is pushed back to where it stood
    const V42 = [[0, 14.30, 0.56, -1.80, 13.98, 1.25, -4.2, 31], [0.50, 14.30, 0.56, -1.80, 13.98, 1.25, -4.2, 31], [1.06, 15.48, 0.80, -3.78, 15.27, 0.02, -4.50, 44], [1.80, 15.42, 0.72, -3.84, 15.23, 0.02, -4.50, 48], [2.45, 15.42, 0.78, -3.60, 15.04, 0.20, -4.84, 38], [3.36, 14.30, 0.56, -1.80, 13.98, 1.25, -4.2, 31], [9, 14.30, 0.56, -1.80, 13.98, 1.25, -4.2, 31]];
    const B42 = (s) => { let i = 0; while (i < V42.length - 2 && V42[i + 1][0] < s) i++; const a = V42[i], b = V42[i + 1], k = smooth(a[0], b[0], s), q = a.map((v, j) => lerp(v, b[j], k)); return W.look(q.slice(1, 4), q.slice(4, 7), { mm: q[7] }); };
    Film.HOLD.B42 = 24;
    const last42 = (s, env, cam) => ({ wire: WIRE.things(U42 + s, LEAP.stump(TAU42(s))), paper: carpet(cam, env.k, s) });
    Film.add('B42', (g, s, sh, env) => {
        const cam = B42(s), later = B42(s + SHUT), u = U42 + s, arm = (q) => LEAP.stump(TAU42(Math.max(0, q))), p = WIRE.end(u, arm(s)), live = 1 - smooth(1.9, 2.15, s) * 0.999, low = smooth(0.85, 1.1, s) * (1 - smooth(2.5, 3.0, s)), or = 0.8 * smooth(2.45, 3.5, s) ** 1.2, f = s - LAND, zap = f >= 0 && f < 0.17 ? 1 : f > 0.40 && f < 0.46 ? 0.5 : 0, R0 = REACH(s), fl = 0.85 + 0.15 * Math.sin(s * 43) * Math.sin(s * 29), fk = smooth(1.62, 2.3, s) * (1 - smooth(2.9, 3.4, s)), fp = onWay(clamp(R0, 0, 0.5)) ?? [15.02, -4.95];
        leap(g, env, 'deco', TAU42(s), { cam, still: s > 0.84 && s < 2.80, later: s > 0.55 && s < 1.08 || s > 2.6 && s < 3.3 ? later : null, t: Song.at.stop2 + s, orange: or, ...last42(s, env, cam), lamps: [tipLamp(p, u, live * (lerp(1, 0.42, low) + 1.5 * zap)), ...(fk > 0 ? [{ at: [fp[0], 0.13, fp[1] + 0.10], color: '#ff9a3c', power: 1.9 * fk * fl, reach: 1.0 }] : [])],
            below: (G, K) => bed(G, K, s, env, 'deco', 'far'), over: (G, K) => {
                gutter(G, cam, f < 0 ? p : [lerp(15.28, fp[0], fk), 0.03, lerp(-4.5, fp[1], fk)], 0.94 * low, f < 0 ? 0.62 : f < 0.4 ? lerp(0.8, 0.42, smooth(0.05, 0.4, f)) : lerp(0.42, 0.95, smooth(1.6, 2.35, s))); const O = { res: env.k, layers: K.all, style: 'deco', ones: 1 };
                tipFire(G, K, env, s, U42, arm, live);
                if (zap) { W.glow(G, cam, p, 0.55 * zap, '#9fc0ff', 0.95 * (f < 0.17 ? Math.exp(-f * 9) : 0.6), []); W.glow(G, cam, p, 0.16, '#ffffff', 0.9 * zap, []); }
                if (f >= 0) { Blaze.sparks(G, cam, { at: [SLIP[0], 0.03, SLIP[2]], kind: 'spark', n: 150, t0: LAND, v: 2.3, dir: [-0.15, 1, 0.25], cone: 1.35, size: 0.42, life: 0.75, floor: 0.02, seed: 3 }, s, O); Blaze.sparks(G, cam, { at: [15.42, 0.03, -4.38], kind: 'spark', n: 34, t0: LAND + 0.40, v: 1.3, dir: [0, 1, 0.1], cone: 1.2, size: 0.4, life: 0.5, floor: 0.02, seed: 4 }, s, O); }
                bed(G, K, s, env, 'deco', 'near');
            } });
        paper(g, env);
    });

    // ---- for its neighbours ----------------------------------------------------------------------------------------------------
    // Film.shared.leap(g, env, 'deco' | 'cel', q, o): THE PICTURE (see leap above) as it stands at the blow's second q; without q, the last drawing of B42: what C01 begins with. No grain of paper over it, no film: whoever shows it lays his own.
    //   o: { cam, t, place, sky, orange, hot, lamps, below, over } · { figures: 1, S, layers }: only the hare, her and what flies, on another's place · leapCam(): its lens · leapEnd: that q · leapHare(q): where the hare is and how it is bent, { place, o } for Props.hare
    Object.assign((Film.shared ??= {}), { looks, leap: (g, env, st = 'deco', q = TAU42(LASTF), o = {}) => leap(g, env, st, q, { orange: st === 'deco' ? 0.8 : 0, ...(st === 'deco' && !o.figures ? last42(LASTF, env, leapCam(1)) : {}), below: (G, K) => bed(G, K, LASTF, env, st, 'far'), over: (G, K) => bed(G, K, LASTF, env, st, 'near'), ...o }), leapCam: () => leapCam(1), leapEnd: TAU42(LASTF), leapHer: LEAP.her, leapHare: (q = TAU42(LASTF)) => ({ place: LEAP.rail(q), o: LEAP.hareAt(q), s: LEAP.s(q) }) });
})();
