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
    const bodyOf = (d) => W.body(d.P, d.p), dress = (n) => ({ style: 'deco', jacket: 1, number: n, coat: COAT[n], cap: !COAT[n], dye: DYE[n] });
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
        const list = [...dogs.map((d) => ({ far: d.far ?? cam.at(...W.from(d.p, [205, 100, 0]))[2], put: (G) => { const q = { res: env.k, lamps: S.lamps, sky: S.sky, behind: [L], ...dress(d.n), ...d.paint }; if (d.after) { const h = W.hound(null, cam, d.p, d.P, q); if (h) d.after(G, h, ctx); } else W.hound(G, cam, d.p, d.P, q); } })), ...(hare?.H ? [{ far: hare.far, put: (G) => hare.H.put(G) }] : []), ...(o.extra?.(ctx) ?? [])].sort((a, b) => b.far - a.far);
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
    Film.add('B01', (g, s, sh, env) => {
        const go = { 1: -0.13, 3: -0.05, 2: 0, 4: 0.05 }, to = { 1: 3.65, 2: 2.3, 3: 4.55, 4: 5.5 }, over = { 1: [0.6, 4.6], 2: [3, 10], 3: [1.4, 9], 4: [1.4, 9] }, v = { 1: 0.98, 2: 0.9, 3: 0.93, 4: 0.88 };
        front(g, env, sh, s, { open: 0, blaze: 1, roll: -0.05, eye: (s) => 7.2 + 0.3 * s + 7.62 * Math.max(0, s - 0.42) ** 1.25, z: (s) => -0.5 * smooth(0.7, 1.55, s), y: (s) => 0.5 - 0.1 * smooth(0, 1.2, s), mm: (s) => 24 + 5 * Math.exp(-s * 6), aim: (s) => [2.35 - 1.2 * smooth(0.1, 1.25, s), 0], dogs: [4, 2, 3, 1].map((n) => starter(n, s - go[n], s, { v: v[n], to: to[n], over: over[n] })) });
        flash(g, 0.2 * hit(s * BT, 0, 9), '#ffdf9c');
    });

    // ---- B34 · the boxes again, when it has gone wrong ---------------------------------------------------------------
    // The picture of B01 with its colour let out: the disc is a cold white, the rays are gone, little light comes with them. The three are away; she presses, late, and is the last to come out.
    Film.add('B34', (g, s, sh, env) => {
        const go = { 4: -0.13, 3: -0.05, 2: 0.0, 1: 0.36 }, to = { 1: 3.55, 2: 2.5, 3: 4.6, 4: 5.6 }, over = { 1: [0.6, 4.6], 2: [1.6, 8], 3: [1.4, 9], 4: [1.4, 9] }, v = { 1: 0.96, 2: 0.95, 3: 0.97, 4: 1 };
        front(g, env, sh, s, { open: 0, blaze: 0.45, lit: 0.5, rim: '#cfe0f0', rays: 0.16, sky: { disc: 'white', beam: 0.75 }, roll: 0.05, eye: (s) => 6.6 + 0.3 * s + 5.4 * Math.max(0, s - 0.42) ** 1.2, z: (s) => 0.35 * smooth(0.5, 1.5, s), y: () => 0.44, mm: (s) => 24 + 4 * Math.exp(-s * 6), aim: (s) => [2.1 - 1.1 * smooth(0.1, 1.2, s), 0], dogs: [4, 2, 3, 1].map((n) => starter(n, s - go[n], s, { v: v[n], to: to[n], over: over[n] })) });
        flash(g, 0.12 * hit(s * BT, 0, 9), '#dfe8f0'); g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.42; g.fillStyle = '#808080'; g.fillRect(-400, -400, 2400, 1700); g.restore();
    });

    // ---- B02 · the approved frame, alive -----------------------------------------------------------------------
    // Lens: 32 mm, on the sand inside the first bend, a little over her back, running with her; it leads her a little and she gains on it.
    //  0      she is in full run already, the hare 3.5 m ahead on its rail, the other three behind her as echoes of spray      0 … 1.54  the lens lets her come forward by 0.24 m      each beat  one stride; the sand flies when her hind feet push
    //  1.54   cut in mid-stride
    // Far to near: disc › terrace, hats on its edge › wall › 4, 3, 2 (spray, their feet dissolve) › the hare and its rail › grains behind her › she › grains before her
    const B02 = (s) => { const q = 60 + s * VEL, [a, b] = rumble(s), k = smooth(0, 1.54, s); return { s: q, cam: W.look(P3(q - 0.6 + 0.24 * k, 2.05, 0.8 + b), P3(q + 0.62 + 0.24 * k, 7, 0.80 + b + a), { mm: 32, roll: -0.05 }) }; };
    Film.add('B02', (g, s, sh, env) => {
        const { s: q, cam } = B02(s), later = B02(s + SHUT).cam, b = s * BT, ec = (n, back, lane, u, up) => { const d = runner(n, q - back - 0.1 * Math.sin(b * 1.3 + n), lane, u); d.p = Stadium.track(d.s, lane, up + 0.04 * Math.sin(b * Math.PI * 2 + n)); return { ...d, shade: 0, after: (G, h, ctx) => echo(G, h, ctx, d) }; };
        const dogs = [runner(1, q, 4.7, b, { paint: { light: 1.2 } }), ec(2, 0.72, 5.7, b + 0.3, 0.26), ec(3, 1.2, 6.4, b + 0.55, 0.62), ec(4, 1.75, 7.1, b + 0.8, 0.98)];
        race(g, env, { cam, later, t: sh.t, dogs, hare: { s: q + 3.5, u: b, mirror: 0 }, sky: { az: 60, el: 8, r: 14 }, under: (G) => grains(G, cam, dogs[0], sh.t, { later, side: -1 }), over: (G) => grains(G, cam, dogs[0], sh.t, { later, side: 1 }) });
    });

    // ---- B03 · from just ahead of the hare -----------------------------------------------------------------------
    // Lens: 23 mm, inside the hare's rail and a metre ahead of it, as high as its belly, looking back down the bend: the hare is near and huge, seen from its front quarter as the dogs are, all in one space.
    //  0      the hare gallops on its arm, 1 is 2.25 m behind it      0 … 1.54  the four gain on it, she most: 1.5 m at the cut; the disc slides behind the bend      each beat  a stride of theirs, a bound of the hare's
    // Far to near: masts, disc › the bend's terrace › 4, 3 › 2 › 1 › the sand they throw › the rail › the hare, its arm, its carriage
    const B03 = (s) => { const q = 84 + s * VEL, [a, b] = rumble(s, 0.7), k = smooth(0, 1.54, s); return { s: q, cam: W.look(P3(q + 0.96 - 0.08 * k, 6.62 - 0.05 * k, 0.64 + b), P3(q - 1.4, 6.86, 0.87 + b + a), { mm: 23, roll: 0.05 }) }; };
    Film.add('B03', (g, s, sh, env) => {
        const { s: q, cam } = B03(s), later = B03(s + SHUT).cam, b = s * BT, k = smooth(0, 1.6, s), dogs = [runner(1, q - 2.25 + 0.75 * k, 6.12, b), runner(2, q - 3.1 + 0.5 * k, 5.35, b + 0.3), runner(3, q - 3.9 + 0.6 * k, 6.62, b + 0.55), runner(4, q - 4.7 + 0.6 * k, 5.28, b + 0.8)];
        race(g, env, { cam, later, t: sh.t, dogs, hare: { s: q, u: b }, sky: { az: -20, el: 9, r: 12 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });

    // ---- B05 · side on, close: she passes 4, then 3 -----------------------------------------------------------------
    // Lens: 40 mm, over the inner rail on the straight of the stand, as high as their shoulders, square to the run: the only place where a race is seen in profile.
    //  0      she is level with 4's tail, 3 leads by a body      0.3 … 0.9  she goes by 4 (it is behind her, then it is gone to the left)      0.9 … 1.55  her head comes up to 3's shoulder      the three strides are out of step
    // Far to near: the tote's windows › the public's rail › the wall › 3 › 4 › she › the sand they throw
    const B05 = (s) => { const q = -34 + s * VEL, [a, b] = rumble(s, 0.7); return { s: q, cam: W.look([q + 0.15, 0.86 + b, 4.45], [q + 0.25, 0.5 + b + a, 1.2], { mm: 40, roll: -0.02 }) }; };
    Film.add('B05', (g, s, sh, env) => {
        const { s: q, cam } = B05(s), later = B05(s + SHUT).cam, b = s * BT, her = q - 0.35 + 0.35 * smooth(0, 1.6, s), dogs = [runner(1, her, 2.0, b), runner(4, q + 0.75 - 1.35 * s, 2.75, b * 0.97 + 0.8), runner(3, q + 1.75 - 1.3 * s, 3.45, b * 0.97 + 0.45)];
        race(g, env, { cam, later, t: sh.t, dogs, sky: { az: 30, el: 11, r: 10 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });
    // ---- B06 · closer: muzzle beside muzzle with 2 --------------------------------------------------------------------
    // Lens: 48 mm from the same side, nearer and lower, as high as their muzzles, a little ahead of them.
    //  0      2 is ahead by a head      0.2 … 1.5  she takes it back, stride by stride, until her nose is level      ears flat, mouths open; the jackets work over the shoulders
    // Far to near: lamps under the balcony, windows › rail and wall › 2 › she › the sand they throw
    const B06 = (s) => { const q = -12 + s * VEL, [a, b] = rumble(s, 0.5); return { s: q, cam: W.look([q + 1.75, 0.6 + b, 3.3], [q + 0.62, 0.64 + b + a, 1.6], { mm: 48, roll: 0.02 }) }; };
    Film.add('B06', (g, s, sh, env) => {
        const { s: q, cam } = B06(s), later = B06(s + SHUT).cam, b = s * BT, k = smooth(0.2, 1.5, s), dogs = [runner(1, q - 0.2 + 0.3 * k, 1.9, b), runner(2, q + 0.08 - 0.12 * k, 2.5, b * 0.98 + 0.4)];
        race(g, env, { cam, later, t: sh.t, dogs, sky: { az: 30, el: 11, r: 10 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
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
    // Lens: 24 mm, on the sand by the line, as low as she is. It runs back before her, brakes at the line, she goes by; it turns after her, late, and stays with what is there: the rail, the hats, the roof, all running to one point, and the disc in it.
    //  0      they come, along the track: she before 2, 4 and 3          beat 3 (1.17 s)  her nose is on the line: the first bulb, the hats go up, one after another from there
    //  1.4 … 2.0  the lens comes round; far off, small, the four run into the light          beats 4 … 7   a bulb on each, hats and slips in the air before the disc; they fall and lie on the sand
    // Far to near: disc, masts › roof › balcony › the rows of hats, the fourth to the first › the public's rail › the wall and the hare's rail › 2 › she › 3 › 4 › the slips and the hats in the air
    const B09 = (s) => {
        const T0 = 0.5, T1 = 1.25, go = (e) => (e < T0 ? e : e < T1 ? T0 + (T1 - T0) * ((x) => x - x * x * x + x * x * x * x / 2)((e - T0) / (T1 - T0)) : T0 + (T1 - T0) / 2) * VEL, x = -1.0 + go(s), her = -4.76 + s * VEL, k = smooth(1.08, 1.95, s), k2 = smooth(1.6, 3.6, s), [a, b] = rumble(s, 1 - smooth(1, 1.6, s)), E = [x + a + 0.5 * k2, 0.55 + b - 0.1 * k2, 0.05 - 2.75 * smooth(1.3, 3.0, s)], to = aim(lerp(-8, 66, k), lerp(1.5, 19 + 3 * k2, k));
        return { her, cam: W.look(E, [Math.min(her + 0.2, x + 1.6), 0.62, -1.75].map((v, i) => lerp(v, E[i] + 4 * to[i], k)), { mm: 24 + 2 * k2, roll: -0.03 * (1 - k) - 0.05 * k }) };
    };
    const BULBS = [[3, 10.2, 2.32, 0], [3.25, 13.1, 2.5, 1], [4, 14.6, 2.46, 0], [4.5, 12.4, 2.65, 1], [5, 17.7, 2.45, 0], [5.12, 13.2, 2.7, 1], [6, 15.3, 2.66, 1], [6.5, 12.6, 2.45, 0], [7, 16.2, 2.48, 0], [7.25, 13.8, 2.7, 2]];
    const FLUNG = [['boater', 3.35, 12.2, 2.4, RAILZ, 0.9, 4.3, 2.0], ['fedora', 3.7, 14.6, 2.5, RAILZ - 0.4, -0.3, 5.1, 1.7], ['top', 4.0, 12.8, 2.45, RAILZ, 0.6, 5.0, 1.5], ['homburg', 4.3, 15.4, 2.5, RAILZ - 0.3, -0.5, 5.2, 2.2], ['boater', 4.7, 14.0, 2.5, RAILZ - 0.5, 0.2, 5.6, 1.9], ['fedora', 5.1, 13.2, 2.4, RAILZ, 0.4, 5.0, 1.3], ['boater', 5.6, 16.0, 2.4, RAILZ, -0.5, 5.3, 2.3], ['homburg', 6.0, 13.6, 2.5, RAILZ - 0.2, 0.3, 5.2, 1.6]];
    Film.add('B09', (g, s, sh, env) => {
        const { her, cam } = B09(s), later = B09(s + SHUT).cam, b = s * BT, up = (x, r) => { const q = b - 3 - 0.10 * Math.abs(x - 11) - 0.35 * R3(Math.round(x * 9), r + 3); return q < 0 ? 0.10 * Math.max(0, Math.sin(b * Math.PI + x * 2)) : Math.min(1, q * 2.4) * (0.5 + 0.5 * Math.abs(Math.cos(Math.PI * (q + 0.3 * R3(Math.round(x * 9), r))))); };
        const dogs = [runner(1, her, 5.25, b - 0.11), runner(2, her - 1.62, 6.0, b + 0.5), runner(4, her - 2.4, 4.9, b + 0.75), runner(3, her - 3.7, 6.0, b + 0.3)];
        // [second it goes, along the rail, how high, row] and [kind, beat, from, m/s]
        const bulbs = BULBS.map(([bt, x, y, r]) => [(b - bt) / BT, [x, y, RAILZ - 0.12 - r * 0.5]]), air = [...FLUNG.flatMap(([kind, bt, x, y, z, vx, vy, vz], i) => flying(kind, (b - bt) / BT, [x, y, z], [vx, vy, vz], i)), ...snow((b - 3.1) / BT, 130, [10.5, 21, 2.3, RAILZ + 0.1])];
        const ctx = race(g, env, { cam, later: s < 2.2 ? later : null, t: sh.t, dogs, set: [(S, L) => airlight(L, cam, HAZE), hats(cam, env.k, { from: -18, to: 30, jump: up, air: HAZE, wave: b * Math.PI, look: (x) => clamp((her - x) * 0.12, -0.9, 0.9), lamps: bulbs.map(([q, p]) => bulbLamp(p, q)) })], place: { wild: smooth(1.0, 1.4, s) }, sky: LINE, casts: air, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 60 })),
            extra: ({ S, L }) => { if (!air.length) return []; const H = W.veil(aloft(air, cam, env.k, S), [L]); return H ? [{ far: 1.2, put: (G) => H.put(G) }] : []; },
            over: (G) => { for (const [q, p] of bulbs) bulb(G, cam, p, q); } });
    });

    // ---- B16 · another race: the four thrown out like shots ----------------------------------------------------------
    // Lens: 24 mm, 3.7 m before the boxes on the infield side, a dog's height, still; it turns after them, late.
    //  0      four crouch behind the bars (the boxes of B01)      0.39 (beat 1)  the four gates fly up      0.42 … 0.56  1, 3, 2, 4 go, each at its own moment: hind legs thrown straight, then the first bound
    //  0.62 … 1.5  the lens turns after them and is left behind: they pass it close and are gone to the right
    // Far to near: disc, masts › stand › boxes 4, 3, 2, 1 with their dogs › the gates › 4, 3, 2, 1 on the sand
    Film.add('B16', (g, s, sh, env) => {
        const b = s * BT, go = 0.39 + 0.0, up = s < go ? Stadium.dropped(s) : Stadium.thrown(s - go), at = (s) => W.look([-36.3, 0.52, 3.12], [-39.0 + 6.4 * smooth(0.62, 1.62, s), 0.80 - 0.1 * smooth(0.6, 1.5, s), 0.35 - 0.7 * smooth(0.6, 1.5, s)], { mm: 24, roll: -0.03 }), cam = at(s), later = at(s + SHUT);
        const dogs = [4, 3, 2, 1].map((n) => starter(n, s - go - 0.03 - [0, 0, 0.1, 0.05, 0.14][n], s));
        race(g, env, { cam, later, t: sh.t, dogs, place: { gate: up }, sky: { az: -30, el: 13, r: 11 } });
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
    // Lens: 24 mm, fourteen centimetres off the sand, a metre and a half behind her nose and inside her, running with her: what flies from her hind feet comes at it.
    //  0      she is in the air, 3 and 2 at the left      each beat  fore feet, hind feet, the push (clods), the long flight      1.54  cut on a push
    // Far to near: sky, mast › the stand and its roof › 2, 3 › she, her shadow › clods and grains
    const B25 = (s) => { const q = -34 + s * VEL, [a, b] = rumble(s, 0.5); return { s: q, cam: W.look([q - 1.42, 0.14 + b, 1.12], [q + 0.0, 0.36 + b + a, 0.46], { mm: 24, roll: -0.05 }) }; };
    Film.add('B25', (g, s, sh, env) => {
        const { s: q, cam } = B25(s), later = B25(s + SHUT).cam, b = s * BT, dogs = [runner(1, q, 2.9, b), runner(2, q - 0.9, 4.2, b + 0.3), runner(3, q + 0.4, 5.3, b + 0.55), runner(4, q - 1.7, 6.2, b + 0.8)];
        race(g, env, { cam, later, t: sh.t, dogs, sky: { az: -30, el: 14, r: 9 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 120 })) });
    });

    // ---- B28 · out of the box, from behind her head ------------------------------------------------------------------
    // One lens from the dark of the box to the whole track: 20 mm, a hand over her loins; it leaves later than she does, falls behind and catches up.
    //  0      she waits low in the stripes of light between the bars, shaking      beat 1 (B34)  the gate is thrown up and she is gone under it
    //  1.2    the lens comes out: the track, the stand at the left, three more backs at her left, the sand they throw flies at us     1.2 … 3.1  it gains on her, stride by stride, the hare always ahead, over there on its rail
    // Far to near: disc › stand, far bend › hare › 4, 3, 2 › she › the sand from her hind feet › the padded walls, the gate over us
    const B28 = (() => {
        const go = 0.39, T = Moves.T.explode, D0 = 292 * W.UNIT, run = (n, s) => { const x = Stadium.box(n), a = s - go - [0, 0, 0.09, 0.05, 0.13][n], q = a - T, v = VEL * (n === 1 ? 1 : 0.995); if (a <= 0) return { n, s: x.s, lane: x.lane, p: x, P: Moves.crouched(s + n), d: 0 }; if (a < T) { const P = Moves.explode(a / T), p = Moves.at(x, P); return { n, s: p.x, lane: x.lane, p, P, d: p.x - x.x }; } const d = D0 + v * q; return { ...runner(n, x.s + d, x.lane, 0.9 + q * BT * v / VEL), d }; };
        const lens = (s) => { const x = Stadium.box(1), late = lerp(0.17, 0.095, smooth(0.9, 2.9, s)), d = run(1, s - late * smooth(go, go + 0.3, s)).d, k = smooth(go + 0.1, go + 0.9, s), [a, b] = rumble(s, k), X = x.x - 0.36 - 0.65 * k + d; return W.look([X, lerp(0.94, 0.66, k) + b, x.z + 0.05 + 0.14 * k], [X + 3.4, lerp(0.20, 0.62, k) + b + a, x.z - lerp(0.22, 0.62, k)], { mm: lerp(21, 23, k), roll: 0.02 * Math.sin(s * 5) * k }); }; return { run, lens, go };
    })();
    Film.add('B28', (g, s, sh, env) => {
        const { go, run, lens } = B28, cam = lens(s), dogs = [1, 2, 3, 4].map((n) => run(n, s)), hs = -41.5 + s * VEL * 0.97 + 1.2 * smooth(1, 3, s);
        race(g, env, { cam, later: s > go ? lens(s + SHUT) : null, n: s < 1.3 ? 26 : 13, t: sh.t, dogs, place: { gate: s < go ? 0 : Stadium.thrown(s - go) }, hare: { s: hs, u: s * BT }, sky: { az: 88, el: 9, r: 10 }, under: (G) => dogs.slice(1).forEach((d) => d.u && grains(G, cam, d, sh.t, { later: lens(s + SHUT), n: 60 })), over: (G) => dogs[0].u && grains(G, cam, dogs[0], sh.t, { later: lens(s + SHUT), n: 170 }) });
    });

    // ---- B35 · the same line, another night: she is the last -----------------------------------------------------------
    // The lens of B09, move for move: it runs back before her, brakes at the line, she goes by. But this time it does not look up: it goes down and in, to the feet behind the rail, and they go.
    //  0      three rumps go by close, she is behind them, her head hanging: as fast as the rest, a stride a beat, and every stride costs her      beat 3 (1.17 s, B46.75)  her nose is on the line; no bulb, no hat
    //  1.0 … 2.7  along the rail the first pair turns on its heel as she passes, then the next, the next: slips fall behind them      1.7 … 2.7  the lens is there: the frame ends at the knee; hems, stockings, trouser legs, spats, canes, each at its own step; slips go by close to the glass
    // Far to near: the steps of the stand › the mass above them › shoes, legs, hems, canes › the public's rail › the wall and the hare's rail › the slips by the lens › she › 2, 3 › 4, cut by the frame
    // They stand under the roof, where the track's lamps do not reach: the sand's light comes up at them, a cold one from the roof draws the leather.
    const sandlight = (x, G = 1) => [{ at: [x - 1, 0.1, -3.2], color: '#ffbf78', power: 1.25 * G, reach: 9 }, { dir: [0.35, 0.9, -0.35], color: '#6f9be8', power: 0.85 }];
    // [shoe, trouser, a cane, beat they turn, beats it takes]
    const CROWD = [['oxford', 'chalk', 0, 2.5, 2.75], ['pump', 0, 0, 2.9, 2.85], ['spectator', 'chalk', 1, 3.5, 2.7], ['spatsWhite', 'dress', 1, 3.2, 2.8], ['brogue', 'dress', 0, 4.0, 2.9], ['court', 0, 0, 4.4, 2.75], ['oxford', 'dress', 1, 5.0, 2.85], ['spectator', 'tweed', 0, 4.7, 2.7], ['strap', 0, 0, 5.6, 2.8], ['spatsWhite', 'chalk', 1, 5.2, 2.75], ['oxford', 'dress', 0, 6.0, 2.9]];
    // a coat is cut wider than the legs in it: the same pose with thighs and knees a little further forward, for the cloth only, or a stride puts a knee through it
    const roomy = (P) => { const on = (V, F, d) => [V[0] + F[0] * d, V[1], V[2] + F[2] * d]; return { ...P, legs: P.legs.map((L) => ({ ...L, P: on(L.P, L.F, 0.045), K: on(L.K, L.F, 0.055) })) }; };
    // White spats, whose upper edge comes through a trouser on a bent leg: above the ankle they take the trouser's colour. at: a leg's point in the place
    const spat = (legs, at) => { const Q = legs.map((L) => { const a = at(L.A), k = at(L.K), d = k.map((v, i) => v - a[i]), l = Math.hypot(...d); return [a, d.map((v) => v / l)]; }); return { mirror: 1, metal: (X, Y, Z, rf, x, y, z) => { let s = 0, m = 1e9; for (const [a, d] of Q) { const u = x - a[0], v = y - a[1], w = z - a[2], r = u * u + v * v + w * w; if (r < m) { m = r; s = u * d[0] + v * d[1] + w * d[2]; } } const h = 14 * (D.hash(Math.floor(x * 900) & 4095, Math.floor((y + z) * 900) & 4095, 3) - 0.5), up = s > -0.004; rf[0] = up ? 74 : 236 + h; rf[1] = up ? 67 : 224 + h; rf[2] = up ? 60 : 196 + h; } }; };
    // Cloth above the knee, which the sand still reaches: from the hem up its light goes out, so that a trouser has a coat over it and not the night. G: how much of it there is, 0 while the lens is far and they are one dark mass
    const hemlit = (M, c, G) => { const L = rgb(c); return { ...M, metal: (X, Y, Z, o, x, y, z) => { M.metal(X, Y, Z, o, x, y, z); const t = 3.3 * G * (1 - smooth(0.92, 1.42, y)) * (0.35 + 0.65 * clamp(Z)) * (0.94 + 0.12 * D.hash(Math.floor(x * 700) & 4095, Math.floor(y * 700) & 4095, 5)); for (let n = 0; n < 3; n++) o[n] += L[n] * t; } }; };
    const leaving = (cam, res, b, x0) => () => {
        const near = smooth(1.5, 2.05, b / BT), G = lerp(0.16, 0.92, near);
        const own = {}, th = CROWD.flatMap(([kd, legs, cane, t0, by], i) => { const her = Shoes.HER[kd], P = Shoes.leave(b - t0, { by, foot: her ? 'court' : 'man' }), X = x0 + i * 0.60 + 0.08 * R3(i, 1), Z = RAILZ - 0.34 - 0.16 * R3(i, 2), A = Math.PI / 2 + 0.3 * (R3(i, 3) - 0.5), at = { x: X, y: 0.5, z: Z, turn: A }, c = Math.cos(A), q = Math.sin(A), wx = X + P.x * c - P.z * q, wz = Z + P.x * q + P.z * c, h = 0.5 + 1.47 + 0.10 * R3(i, 6), n = 900 + i;
            const out = [...Shoes.pair(kd, P, { ...at, legs: legs || undefined, seed: i }).map((t) => { if (t.mat !== 'sh.spatW') return t; own['b1.spat' + i] ??= spat(P.legs, ([a, h, e]) => [X + a * c - e * q, 0.5 + h, Z + a * q + e * c]); return { ...t, mat: 'b1.spat' + i }; }), ...(her ? Shoes.gown(P, { ...at, hem: 0.36 + 0.08 * R3(i, 4), mat: 'sh.velvet' }) : Shoes.coat(roomy(P), { ...at, mat: 'sh.navy', hem: 0.44 + 0.09 * R3(i, 5), r: 0.088 })), ...W.put(one(n, h, 0, 9, 1, { skirt: false }), { x: wx, z: wz, ry: Math.PI / 2 - (A + (P.turn ?? 0)) })];
            // the cane: set down, left behind, brought up again, one step late
            if (cane) { const D0 = Math.hypot(P.x, P.z), k = 0.72, f = D0 / k, m = Math.floor(f), g1 = smooth(0.5, 1, f - m), foot = (m + g1) * k + 0.10, u = D0 > 0.02 ? 1 : 0, dx = u ? (wx - X) / D0 : 0, dz = u ? (wz - Z) / D0 : 0, tx = X + 0.27 + dx * foot * u, tz = Z + 0.02 + dz * foot * u, hx = wx + 0.27, hz = wz + 0.02; out.push(...W.put(Shoes.cane(), { x: tx, y: 0.5 + 0.09 * Math.sin(Math.PI * g1), z: tz, rx: Math.atan2(hz - tz, 0.86), rz: -Math.atan2(hx - tx, 0.86), ry: 0 })); }
            return out; });
        // two slips out of each hand: let go as they turn, they see-saw down to the floor
        CROWD.forEach((c, i) => { for (const k of [0, 1, 2]) { const e = (b - c[3] - 0.05 - 0.45 * k) / BT; if (e < 0) continue; const h = (q) => R3(i * 3 + k, q + 60), T = 0.95 + 0.5 * h(1), f = Math.min(1, e / T), y = lerp(1.42, 0.506, f), sw = (1 - f) ** 0.3 * (f > 0 ? 1 : 0), a = e * (7 + 3 * h(2)) + 6 * h(3); th.push(...W.put(Props.slip(Math.floor(h(4) * 3), 0.3 + 0.5 * h(5)), { x: x0 + i * 0.60 + 0.16 * (k - 1) + 0.07 * Math.sin(a) * sw, y: y + 0.02 * Math.cos(a * 2) * sw, z: RAILZ - 0.20 + 0.10 * h(6) + 0.05 * Math.cos(a) * sw, rx: lerp(0.7 * Math.sin(a), -Math.PI / 2, f > 0.98 ? 1 : 0), ry: 6 * h(7) + e * 2 * sw, rz: 0.8 * Math.cos(a + 1) * sw })); } });
        const wool = hemlit(mass('#0a1026', '#1c2850', '#ffd9a0', cam, { hot: 0.55, low: 0.8 }), '#4a4450', near), velvet = hemlit(mass('#170a1c', '#3c1830', '#ffc9a0', cam, { hot: 0.6, low: 0.8 }), '#54222e', near);
        return dusk(W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: [...sandlight(x0 + 3, 1.15 * G), { at: [x0 + 3.4, 0.72, -4.0], color: '#ffd79a', power: 0.8 * G, reach: 4 }], sky: ['#1c3468', '#2a1c20', 0.42], mats: { ...own, ...Props.mats('deco', cam), ...Shoes.mats('deco', cam), ...cloths(cam, { hot: 0.7, low: 0.3 }), 'sh.navy': wool, 'sh.velvet': velvet } }), cam, 1.42, 0.98, [7, 11, 28], 0.9);
    };
    const B35 = (s) => {
        const T0 = 0.5, T1 = 1.25, go = (e) => (e < T0 ? e : e < T1 ? T0 + (T1 - T0) * ((x) => x - x * x * x + x * x * x * x / 2)((e - T0) / (T1 - T0)) : T0 + (T1 - T0) / 2) * VEL, x = -0.7 + go(s), her = -4.9 + s * VEL, k = smooth(1.0, 1.65, s), k2 = smooth(1.15, 2.15, s), k3 = smooth(1.9, 2.8, s), [a, b] = rumble(s, 1 - smooth(1, 1.6, s));
        return { her, cam: W.look([x + a + 0.7 * k2 + 0.5 * k3, 0.55 + b + 0.20 * k2, 0.05 - 3.45 * k2], [Math.min(her + 0.2, x + 1.6), 0.62, -1.75].map((v, i) => lerp(v, [x + 1.35 + 0.55 * k3, 0.80 - 0.23 * k2, -5.5][i], k)), { mm: 24 + 15 * k2, roll: -0.03 * (1 - k) + 0.015 * k2 }) };
    };
    Film.add('B35', (g, s, sh, env) => {
        const { her, cam } = B35(s), later = B35(s + SHUT).cam, b = s * BT, u = b - 0.11;
        const dogs = [runner(1, her, 5.25, u, { P: Moves.heavy(u, { stride: STEP }) }), runner(4, her + 2.3, 4.75, b + 0.35), runner(2, her + 3.0, 6.1, b + 0.8), runner(3, her + 4.2, 5.6, b + 0.1)];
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
            [0, { y: 243, x: -14, back: [-0.36, -0.32, -0.26], neck: [-0.7, -0.8], nose: -0.35, jaw: 0.9, ears: [0.95, 0.8], fr: { x: 336, y: 256, z: 16, paw: 0.1 }, fl: { x: 304, y: 256, z: 16, paw: 0.05, bend: 0.2 }, hr: { x: -6, y: 330, z: 18, paw: -1.9 }, hl: { x: -34, y: 356, z: 18, paw: -2.0 }, tail: [[0.9, 0], [0.2, 0], [0.1, 0], [0, 0], [0, 0]] }],
            [0.04, { y: 240, x: -10, back: [-0.46, -0.44, -0.40], neck: [-0.95, -1.1], nose: -0.6, jaw: 0.95, fr: { x: 336, y: 262, paw: 0.1 }, fl: { x: 304, y: 262, paw: 0.05 }, hr: { x: 0, y: 344 }, hl: { x: -28, y: 372 } }],
            [0.12, { y: 226, x: 4, back: [-0.6, -0.56, -0.44], neck: [-1.05, -1.35], nose: -0.85, jaw: 0.7, fr: { x: 338, y: 252, bend: 0.2 }, fl: { x: 306, y: 252, bend: 0.2 }, hr: { x: 8, y: 376 }, hl: { x: -22, y: 404 }, tail: [[1.3, 0], [0.3, 0], [0.2, 0], [0.1, 0], [0, 0]] }],
            [0.24, { y: 219, x: 14, back: [-0.72, -0.56, -0.34], neck: [-1.1, -1.5], nose: -1.0, jaw: 0.34, fr: { x: 342, y: 240, bend: 0.25 }, fl: { x: 310, y: 240, bend: 0.25 }, hr: { x: 20, y: 412, paw: -1.7 }, hl: { x: -12, y: 446, paw: -1.8 } }],
            [0.5, { y: 217, x: 20, back: [-0.68, -0.48, -0.26], neck: [-1.1, -1.5], nose: -1.05, jaw: 0.3, fr: { x: 344, y: 232 }, fl: { x: 312, y: 232 }, hr: { x: 40, y: 404, paw: -1.5 }, hl: { x: 4, y: 446, paw: -1.7 }, tail: [[1.0, 0], [0.1, 0], [0, 0], [-0.1, 0], [-0.1, 0]] }],
            [0.7, { y: 214, x: 24, back: [-0.62, -0.42, -0.2], hr: { x: 58, y: 380, paw: -1.4 }, hl: { x: 20, y: 428, paw: -1.6 } }]], { late: 0.03 });
        const her = (q) => { const S = film(clamp(q + 0.04, 0, 0.7)), r = Stadium.track(s(q), Stadium.HARE), ax = (330 - 205) * U, p = { x: r.x - 0.05 - ax * Math.cos(TURN), y: 0, z: r.z - ax * Math.sin(TURN), turn: TURN }; return { S, P: { ...Moves.pose(S), muzzle: 0 }, p }; };
        // the wire muzzle breaks at tau 0, off her face as it was on it then
        const wires = () => once('leap-wires', () => { const h = her(0); return Rig.muzzleBits({ ...h.P, muzzle: true }, h.p); }), hareAt = (q) => ({ run: 0.1, roll: s(q), bend: bend(q), snap: snap(q) }), stump = (q) => W.app(W.tf(rail(q)), [0.005, 0.245, 0.10]);
        const pieces = (q) => (q <= 0.05 ? [] : [...Props.bits(q - 0.05, { at: W.app(W.tf(rail(0.02)), Props.hareSpots(hareAt(0.02)).back), n: 26, v: [2.6, 1.7, 1.1], spread: 2.3, seed: 41, floor: 0 }), ...(q > 0.28 ? Props.bits(q - 0.28, { at: stump(0.28), n: 16, v: [1.0, 1.0, 0.9], spread: 1.9, seed: 7, floor: 0 }) : [])]);
        // what is left of the lead: it trails, is thrown forward over her when she stops, and hangs a little in the air
        const stub = (q, C) => { const a = lerp(2.75, 0.75, smooth(0.02, 0.5, q)), c = Math.cos(TURN), z = Math.sin(TURN), P = [C.ring]; let d = a; for (let i = 0; i < 16; i++) { const e = i / 15; d = a + 0.9 * e * Math.sin(q * 9 + e * 3) + (1 - smooth(0.02, 0.5, q)) * 0.3 * e; const l = P[i], st = 0.024; P.push([l[0] + st * Math.cos(d) * c + 0.004 * e, l[1] + st * Math.sin(d), l[2] + st * Math.cos(d) * z + 0.010 * Math.sin(e * 5 + q * 6)]); } return P; };
        return { s, rail, bend, snap, her, wires, hareAt, pieces, stub, stump, TURN };
    })();
    const MOT = Stadium.MOTOR, onMotor = (p) => [MOT[0] + p[0], MOT[1] + p[1], MOT[2] + p[2]];
    // the owner's drink, as B36 left it on the motor's foot
    // The drink that ran down from the rail (B36), as the airbrush has it: deep and red where it is thick, amber where it thins, one bright lip on the side of the lamps and a long sheen across it
    const drink = () => { const c = onMotor(Props.motorSpots.puddle), P = ['#b83a08', '#e8640e', '#fb921f', '#ffc862', '#fff2cc'].map(rgb); return { mirror: 1, dark: 1, ink: 0, metal: (X, Y, Z, o, x, y, z) => { const u = (x - c[0]) / 0.15, v = (z - c[2]) / 0.052, a = Math.atan2(v, u), k = Math.hypot(u, v) / (1 + 0.16 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 9 + 2)), side = 0.5 - 0.5 * Math.sin(a + 0.4); let q = 1.7 * smooth(0.15, 0.95, k + 0.10 * Math.sin(u * 5 + v * 2)); const w = u * 0.5 - v * 0.62, sheen = smooth(0.16, 0.24, w) * (1 - smooth(0.24, 0.52, w)) * (1 - smooth(0.62, 0.86, k)); q = Math.max(q, 3.4 * sheen, 3.8 * side * smooth(0.80, 0.86, k) * (1 - smooth(0.93, 0.99, k))); const i = Math.min(3, Math.floor(q)), f = q - i; for (let n = 0; n < 3; n++) o[n] = 3 * lerp(P[i][n], P[i + 1][n], f); } }; };
    const puddle = () => once('leap-puddle', () => { const [x, y, z] = Props.motorSpots.puddle, r = (a) => 1 + 0.16 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 9 + 2); return W.surf((u, v) => { const a = -u * TAU, k = v < 0.12 ? 1 : 1 - (v - 0.12) / 0.88, R = r(a) * (0.35 + 0.65 * k); void R; return [x + 0.15 * k * r(a) * Math.cos(a), y + 0.0052 * Math.min(1, v / 0.12) ** 0.6 - 0.0012 * (1 - k), z + 0.052 * k * r(a) * Math.sin(a)]; }, 64, 10, 'pr.juice', { closed: 1, size: [0.4, 0.1] }); });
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
            let A = Stadium.shoot(S, cel ? {} : { fine: 1 }); const M = W.shoot(W.put([...Props.motor(), ...puddle()], { x: MOT[0], y: MOT[1], z: MOT[2] }), cam, { style: st, res, lamps: [...S.lamps, ...add.slice(1)], sky: S.sky, mats: cel ? Props.mats(st, cam) : { ...Props.mats(st, cam), 'pr.juice': drink() } }); A = join(A, M); if (!cel) A = join(A, hats(cam, res, { from: 6, to: 22, x: 13.6, rows: 3, jump: (x) => 0.25 + 0.2 * Math.sin(x * 7), skip: (x) => x > 11.9 && x < 16.6, look: (x) => clamp((x - 13.8) * 0.12, -0.6, 0.6) })()); if (o.later) A = Stadium.rush(A, o.later, { most: 90, n: 13 }); A.put(g); L = [A];
            Stadium.shade(g, S, A, [...W.body(P, h.p), ...hare], cel ? 0.7 : 0.86); if (cel) Blaze.fires(g, cam, S.fires, t, { res, when: 'front', smoke: 0, layers: [A] });
        }
        const lit = { res, lamps: [...S.lamps, ...add], sky: S.sky }, K = { cam, S, L }; o.below?.(g, K);
        const mats = Props.mats(st, cam, { hot: o.hot, world: { run: [1, 0], disc: { dir: aim(24, 11), r: 0.25 }, dogs: Props.shapes([{ P, place: h.p }], 1.2) } }), HL = W.shoot(hare, cam, { style: st, ...lit, mats }); if (HL) { W.veil(HL, L); HL.put(g); }
        const D = W.hound(g, cam, h.p, P, { style: st, ...lit, cap: true, behind: [...L, HL].filter(Boolean), ...{} }), skin = D && Props.skinLayer(D), all = [...L, HL].filter(Boolean);
        const CL = W.shoot([...C.things, ...Props.lead(null, null, { half: 'b', P: LEAP.stub(q, C) })], cam, { style: st, ...lit, mats }); if (CL) W.veil(CL, [skin, ...all]).put(g);
        const fly = LEAP.pieces(q); if (fly.length) W.veil(W.shoot(fly, cam, { style: st, ...lit, mats }), [skin, ...all])?.put(g); if (q >= 0) { const w = W.shoot(Rig.burst(LEAP.wires(), Math.max(0.004, q), { drift: [2.0, 0.9, 0.9], power: 1.25, floor: 0, seed: 41 }), cam, { style: st, ...lit, mats: Rig.BITS }); if (w) W.veil(w, [skin, ...all]).put(g); }
        o.over?.(g, { ...K, skin, all, S }); if (!cel && !o.figures) Stadium.halos(g, S, [...all]);
        if (or && !cel) ember(g, or); K.all = all;
        return K;
    }
    // how the blow's own time runs: B41 opens on the drawing in which she is down on it, runs five frames as it is, then the film winds down; B42 at a twenty-fifth
    const F41 = Math.ceil(Song.at.hit * 24 - 1e-6) / 24 - Song.at.hit, TAU41 = (s) => { const x = s - F41 - 0.002; return x < 0 ? x : x < 0.22 ? x : 0.22 + 0.10 * (x - 0.22) + 0.09 * (1 - Math.exp(-(x - 0.22) / 0.10)); }, L41 = 28.6 / 24, TAU42 = (s) => TAU41(L41) + 0.10 * 0.35 * (1 - Math.exp(-s / 0.35)) + 0.036 * s;

    // ---- B41 · HIT -------------------------------------------------------------------------------------------------------
    // Exposure, in frames:  0  she is on it: both fore paws and the chest down on its back, the muzzle still whole; nothing else, the dark behind them      1  the same, a hand deeper: the back gives, the wires of the muzzle start apart; a glint between paw and chrome
    //  2 … 7  the light takes it, from behind them: the star, the ear off, the wires in the air      9 (0.39 s)  the arm cracks: a second, cold light      10 …  the film winds down
    Film.add('B41', (g, s, sh, env) => {
        const q = TAU41(s), n = Math.round((s - F41) * 24), sk = Math.exp(-s * 9) * 0.05, k = smooth(0, 1.1, s), cam0 = leapCam(k), E = cam0.E, cam = W.look([E[0] + sk * Math.sin(s * 90), E[1] + sk * Math.cos(s * 77), E[2]], [lerp(13.72, 13.98, k) + sk * Math.sin(s * 81 + 2), lerp(1.30, 1.25, k) + sk * Math.cos(s * 95), -4.2], { mm: 31 }), hit = W.app(W.tf(LEAP.rail(0)), Props.hareSpots(LEAP.hareAt(0.01)).back), crack = LEAP.stump(q), c = s - 0.39;
        leap(g, env, 'deco', q, { cam, t: sh.t, lamps: [...(n >= 2 && n < 7 ? [{ at: [hit[0] - 0.1, hit[1] + 0.1, hit[2] - 0.45], color: '#ffc46a', power: 1.1 * Math.exp(-(n - 2) * 0.4), reach: 1.4 }] : []), ...(c >= 0 && c < 0.2 ? [{ at: [crack[0], crack[1], crack[2] + 0.2], color: '#cfe0ff', power: 3 * (1 - c / 0.2), reach: 1.4 }] : [])],
            below: (G) => { if (n >= 2) Blaze.nova(G, cam, { at: [hit[0], hit[1], hit[2] - 0.3], r: 1.15, seed: 41, sparks: 0, chrome: 0 }, s - F41 - 2 / 24 + 1e-4, { res: env.k }); }, over: (G, K) => { if (n < 3) { const c = cam.at(hit[0] + 0.30, hit[1] + 0.05, hit[2] + 0.1); Blaze.glint(G, c[0], c[1], [70, 130, 60][n], [0.75, 1, 0.5][n]); } Blaze.sparks(G, cam, { at: hit, kind: 'spark', n: 80, t0: F41 + 2 / 24, v: 5, dir: [0.7, 0.7, 0.4], cone: 1.2, size: 0.62, life: 0.5, floor: 0 }, s, { res: env.k, layers: K.L }); if (c > -0.01) Blaze.sparks(G, cam, { at: crack, kind: 'spark', n: 46, t0: 0.39, v: 3.4, dir: [0.4, 0.8, 0.5], cone: 1.1, size: 0.5, life: 0.4, floor: 0 }, s, { res: env.k, layers: K.L }); } });
        paper(g, env);
    });

    // ---- B42 · the spark ---------------------------------------------------------------------------------------------------
    // The same place and the same blow at a twenty-fifth of its pace. The lens: 31 mm as B41 left it; at 0.9 it lets itself down after the spark, round her head and over the rail, until it looks down into the gutter; at 2.5 the light pushes it out again, back to where it stood.
    //  0      wires, splinters, a bolt turn in the air; she and the hare go on by a hair      0.75  one spark lets go of the broken arm      0.75 … 1.95  it falls, behind the rail, past the winch
    //  1.95   it is in the orange puddle: one blue drawing      2.0 … 2.9  a blue flame, white at the root, eats along the cable both ways, to the brass posts and to the winch, and lights them from below      2.2 … 2.7  the drink itself takes, and turns orange      2.7 … 3.5  it grows: then the gutter before it, then the apron behind the rail
    // Far to near: hats › windows › the public's rail › her hind legs › the motor, its cable, the puddle › the hare's rail › the hare › her head and paws › what flies
    const DROP = [0.75, 1.95], sparkAt = (s) => { const e = s - DROP[0], T = DROP[1] - DROP[0], a = LEAP.stump(TAU42(s)), b = onMotor(Props.motorSpots.puddle), v = 0.32, G = 2 * (a[1] - b[1] + v * T) / (T * T), k = e / T; return [lerp(a[0], b[0], k), a[1] + v * e - G * e * e / 2, lerp(-4.03, b[2], k)]; };
    const B42 = (s) => { const d = smooth(0.85, 1.95, s) * (1 - smooth(2.5, 3.32, s)), A = [14.30, 0.56, -1.80, 13.98, 1.25, -4.2, 31], B = [15.12, 0.96, -3.72, 14.34, 0.12, -4.28, 33], q = A.map((v, i) => lerp(v, B[i], d)); return W.look(q.slice(0, 3), q.slice(3, 6), { mm: q[6] }); };
    // lit: is a point (x, y on the stage, z metres off) in front of these layers?
    const open = (Ls, c) => Ls.every((L) => { if (!L) return true; const x = Math.floor((c[0] - L.box[0]) * L.res), y = Math.floor((c[1] - L.box[1]) * L.res); return x < 0 || y < 0 || x >= L.w || y >= L.h || L.D[y * L.w + x] > c[2] - 0.01 || L.A[y * L.w + x] < 0.4; });
    // What the blue flame lit. Three beds, one behind the other: the drink on the motor's foot; the grease and the slips in the gutter before it, between the hare's rail and us; and what lay on the apron behind the public's rail. Each is painted where it stands: the far one before the figures, the near ones after them.
    const LASTF = 3727 / 24 - Song.at.stop2, BEDS = (k, j = 1) => ({ far: [{ at: [MOT[0] + 0.4, 0.50, RAILZ - 0.42], w: 3.4 * smooth(0.35, 1, k), d: 0.5, h: 0.10 + 0.62 * smooth(0.35, 1, k), seed: 77, k: Math.min(1, 2 * clamp(k - 0.35)) }], near: [{ at: onMotor([0.2, 0.07, 0.2]), w: 0.26 + 0.34 * j + 1.5 * k, d: 0.1 + 0.1 * j, h: 0.13 + 0.09 * j + 1.05 * k, seed: 42, k: Math.min(1, 1.8 * j) }, { at: [MOT[0] - 0.1, 0.02, -3.52], w: 2.6 * smooth(0.45, 1, k), d: 0.34, h: 0.08 + 0.42 * smooth(0.45, 1, k), seed: 91, k: Math.min(1, 2.4 * clamp(k - 0.45)) }] });
    const catches = (s) => smooth(2.12, 2.7, s), burning = (s) => smooth(2.7, 3.65, s), bed = (G, K, s, env, st, side) => { const k = burning(s), j = catches(s); if (j <= 0) return; const F = BEDS(k, j)[side].filter((f) => f.k > 0.2); if (!F.length) return; const t = 40 + s, O = { res: env.k, layers: side === 'far' ? K.L : K.all, ...(st === 'deco' ? { style: st } : {}), soot: 0 }; Blaze.fire(G, K.cam, F, t, O); if (side === 'near' && k > 0.05) Blaze.sparks(G, K.cam, { at: onMotor([0.2, 0.2, 0.2]), kind: 'ember', rate: 6 * j + 20 * k, v: 1.1, w: 1.6, d: 0.3, life: 1.5, size: 0.010, seed: 5 }, t, O); };
    // The blue flame: spirit burning, low and quick, along a line. From the foot of it a run of small licks that eat along the cable, white at the root, blue at the edge; a skin of it on the drink. u: how far along the cable (0 the posts … 1 the winch) it has got, from the puddle at 0.5
    const CABLE = 26, wick = (u0, u1) => Array.from({ length: CABLE + 1 }, (_, i) => { const p = onMotor(Props.motorSpots.cable(clamp(lerp(u0, u1, i / CABLE)), 1)); return [p[0], p[1] + 0.006, p[2]]; });
    // down in the gutter it is night: away from the spark, then from the flame, the picture goes into the dark
    function gutter(G, cam, at, k, r) { if (k <= 0.01) return; const c = cam.at(...at), R = r * cam.f / c[2], Q = G.createRadialGradient(c[0], c[1], R * 0.12, c[0], c[1], R); Q.addColorStop(0, 'rgba(255,255,255,1)'); for (const [o, a] of [[0.3, 0.86], [0.6, 0.5], [1, 0.26]]) Q.addColorStop(o, `rgba(${[255 * lerp(a, 1, a) * lerp(1, 0.82, 1 - a), 255 * lerp(a, 1, a) * lerp(1, 0.9, 1 - a), 255 * lerp(a, 1, a)].map((v) => v | 0)},1)`); G.save(); G.globalCompositeOperation = 'multiply'; G.globalAlpha = k; G.fillStyle = Q; G.fillRect(-60, -60, 1720, 1020); G.restore(); }
    function bluefire(G, K, s, env, f, k) {
        const A = 0.5 * smooth(0, 0.95, f) ** 0.9, pud = onMotor(Props.motorSpots.puddle), t = 60 + s, O = { res: env.k, layers: K.all, style: 'deco', pal: Blaze.BLUE, halo: 0, soot: 0, ones: 1 }, q = clamp(f / 0.12), F = [{ at: [pud[0], pud[1] + 0.004, pud[2]], w: 0.29 * q, d: 0.09, h: (0.17 + 0.06 * Math.exp(-f * 6)) * k, seed: 61, k: q * k * (1 - catches(s)), rows: 1.5, fat: 1.35, heat: 1.15 }];
        if (A > 0.02) F.push({ edge: wick(0.5 - A, 0.5), w: 0.5, d: 0.02, h: 0.13 * k, seed: 62, k, rows: 1, fat: 1.5, heat: 1.15 }, { edge: wick(0.5, 0.5 + A), w: 0.5, d: 0.02, h: 0.13 * k, seed: 63, k, rows: 1, fat: 1.5, heat: 1.15 });
        // where it runs it is highest
        if (A > 0.02 && A < 0.497) for (const [m, sd] of [[-1, 64], [1, 65]]) F.push({ edge: wick(0.5 + m * A, 0.5 + m * Math.max(0, A - 0.07)), w: 0.1, d: 0.03, h: 0.21 * k, seed: sd, k, rows: 1.2, fat: 1.2, heat: 1.2 });
        Blaze.fire(G, K.cam, F, t, O);
        // its light, on the air and on what is near; the white heart along the wire
        G.save(); G.globalCompositeOperation = 'screen'; const line = A > 0.02 ? wick(0.5 - A, 0.5 + A) : []; for (let i = 0; i < line.length; i += 3) W.glow(G, K.cam, [line[i][0], line[i][1] + 0.03, line[i][2]], 0.13, '#3f78ff', 0.34 * k * (0.8 + 0.2 * Math.sin(s * 37 + i)), K.all); W.glow(G, K.cam, [pud[0], pud[1] + 0.05, pud[2]], 0.36, catches(s) > 0.5 ? '#ff8a34' : '#4f7dff', 0.6 * k * Math.abs(1 - 2 * catches(s)), []); G.restore();
        // a little smoke, thin, let go from the tips, that the airbrush only breathes on
        G.save(); G.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const life = 1.1, a = (s * 1.0 + i / 9 * life + 40) % life, born = s - a; if (born < DROP[1] + 0.15) continue; const u = a / life, h = R3(Math.round((s - a) * 8.18), i + 210), v = 0.5 + (h - 0.5) * 2 * A, p = i % 3 ? [pud[0] + 0.12 * (h - 0.5), pud[1], pud[2]] : onMotor(Props.motorSpots.cable(clamp(v), 1)), c = K.cam.at(p[0] + 0.05 * Math.sin(a * 5 + i), p[1] + 0.14 + 0.42 * a, p[2]), r = (0.045 + 0.13 * u) * K.cam.f / c[2], Q = G.createRadialGradient(c[0], c[1], r * 0.1, c[0], c[1], r); Q.addColorStop(0, `rgba(150,170,225,${0.15 * k * Math.sin(Math.PI * u)})`); Q.addColorStop(0.6, `rgba(130,150,215,${0.08 * k * Math.sin(Math.PI * u)})`); Q.addColorStop(1, 'rgba(120,140,210,0)'); G.fillStyle = Q; G.fillRect(c[0] - r, c[1] - r, r * 2, r * 2); } G.restore();
    }
    const bluelamps = (s, f, k) => { if (f < 0) return []; const j = catches(s); const A = 0.5 * smooth(0, 0.95, f) ** 0.9, pud = onMotor(Props.motorSpots.puddle), fl = (n) => 0.85 + 0.15 * Math.sin(s * 43 + n * 2) * Math.sin(s * 29 + n); return [{ at: [pud[0], pud[1] + 0.10, pud[2] + 0.07], color: j > 0.5 ? '#ff9a3c' : '#5b8cff', power: 2.2 * k * fl(0) * Math.abs(1 - 2 * j), reach: 0.9 }, ...(A > 0.05 ? [-1, 1].map((m, i) => { const p = onMotor(Props.motorSpots.cable(clamp(0.5 + m * A), 1)); return { at: [p[0], p[1] + 0.09, p[2] + 0.06], color: '#6f9cff', power: 1.5 * k * fl(i + 1), reach: 0.6 }; }) : [])]; };
    Film.add('B42', (g, s, sh, env) => {
        const cam = B42(s), f = s - DROP[1], or = 0.8 * smooth(2.45, 3.5, s) ** 1.2, blue = clamp(f / 0.08) * (1 - smooth(2.95, 3.45, s)), flick = 0.85 + 0.15 * Math.sin(s * 43) * Math.sin(s * 29), pud = onMotor(Props.motorSpots.puddle), sp = s >= DROP[0] && f < 0 ? sparkAt(s) : null;
        leap(g, env, 'deco', TAU42(s), { cam, t: Song.at.stop2 + s, orange: or, lamps: [...(sp ? [{ at: [sp[0], sp[1], sp[2] + 0.08], color: '#ffb45a', power: 1.6 * flick, reach: 0.5 }] : []), ...(blue > 0 ? bluelamps(s, f, blue) : [])],
            below: (G, K) => bed(G, K, s, env, 'deco', 'far'), over: (G, K) => {
                const down = smooth(1.2, 1.9, s) * (1 - smooth(2.6, 3.0, s)); gutter(G, cam, f < 0 ? sparkAt(Math.max(DROP[0], s)) : pud, 0.92 * down, lerp(0.75, 0.95, smooth(0, 0.5, f)));
                const Ls = [...K.all, K.skin], O = { res: env.k, layers: K.all, style: 'deco' };
                if (sp) { G.save(); G.globalCompositeOperation = 'screen'; for (let i = 14; i >= 0; i--) { const e = s - i * 0.012; if (e < DROP[0]) continue; const c = cam.at(...sparkAt(e)); if (!open(Ls, c)) continue; const r = Math.max(1.1, 0.0052 * cam.f / c[2]) * (1 - i / 17); G.globalAlpha = (1 - i / 15) ** 1.6; G.fillStyle = i < 2 ? '#fffbe6' : i < 6 ? '#ffd070' : '#ff7a28'; G.beginPath(); G.arc(c[0], c[1], r, 0, 7); G.fill(); } G.restore(); const c = cam.at(...sp); if (open(Ls, c)) { W.glow(G, cam, sp, 0.11, '#ffb050', 0.9 * flick, []); Blaze.glint(G, c[0], c[1], 0.055 * cam.f / c[2] * (0.8 + 0.4 * flick), 0.9); } }
                if (f >= 0 && f < 0.15) Blaze.sparks(G, cam, { at: pud, kind: 'spark', n: 16, t0: DROP[1], v: 1.1, dir: [0, 1, 0.3], cone: 1.1, size: 0.4, floor: pud[1] }, s, O); if (blue > 0.02) bluefire(G, K, s, env, f, blue);
                bed(G, K, s, env, 'deco', 'near');
            } });
        paper(g, env);
    });

    // ---- for its neighbours ----------------------------------------------------------------------------------------------------
    // Film.shared.leap(g, env, 'deco' | 'cel', q, o): THE PICTURE (see leap above) as it stands at the blow's second q; without q, the last drawing of B42: what C01 begins with. No grain of paper over it, no film: whoever shows it lays his own.
    //   o: { cam, t, place, sky, orange, hot, lamps, below, over } · { figures: 1, S, layers }: only the hare, her and what flies, on another's place · leapCam(): its lens · leapEnd: that q · leapHare(q): where the hare is and how it is bent, { place, o } for Props.hare
    Object.assign((Film.shared ??= {}), { leap: (g, env, st = 'deco', q = TAU42(LASTF), o = {}) => leap(g, env, st, q, { orange: st === 'deco' ? 0.8 : 0, below: (G, K) => bed(G, K, LASTF, env, st, 'far'), over: (G, K) => bed(G, K, LASTF, env, st, 'near'), ...o }), leapCam: () => leapCam(1), leapEnd: TAU42(LASTF), leapHer: LEAP.her, leapHare: (q = TAU42(LASTF)) => ({ place: LEAP.rail(q), o: LEAP.hareAt(q), s: LEAP.s(q) }) });
})();
