// Section c3 · the road and the sea, in '80s anime cel: C17 C18 C19 C20 C21 C22, then the ending, C32 – C38.
//
// Every place is a real one in metres (rig/outside.js), seen through one lens (World.look); the dogs are the body of the rig in the same space (World.hound).
// `scene` puts a frame together from far to near: the place, the dogs with the grass that stands before each of them, what lies over the lens.
// At the head of each shot: its lens and why, its sheet of times, what stands in front of what.
//
// The two of them run and walk on ones when the lens goes with them; on twos when it holds still. Nothing is kept between frames.
(() => {
    const W = World, O = Outside, M = Moves, { clamp, lerp, smooth } = Body, { min, max, abs, sin, cos, floor, ceil, round, hypot, atan2, exp, sqrt, PI } = Math, TAU = PI * 2, U = W.UNIT, BT = 60 / 119.44, fr = (x) => x - floor(x);
    const twos = (t) => floor(t * 12 + 1e-4) / 12, at = (n, b = 0) => Song.C(n + b / 4), ease = (a, b, x) => smooth(a, b, x), out = (a, b, x) => 1 - (1 - clamp((x - a) / (b - a))) ** 3, inn = (a, b, x) => clamp((x - a) / (b - a)) ** 3, rng = (...a) => Motion.rng(a.join('/')), mixA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), pulse = (t, d = 5) => exp(-Song.beat(t) * BT * d);
    // time bent: keys [[second of the shot, second of the move] …], straight between them
    const bend = (K, s) => { let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1]; return lerp(p, q, clamp((s - a) / (b - a))); };
    // the same, without corners, from key to key
    const glide = (K, s) => { const n = K.length, m = K.map((q, i) => { if (!i || i === n - 1) return 0; const a = (q[1] - K[i - 1][1]) / (q[0] - K[i - 1][0]), b = (K[i + 1][1] - q[1]) / (K[i + 1][0] - q[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }); let i = 0; while (i < n - 2 && s > K[i + 1][0]) i++; const [t0, A] = K[i], [t1, B] = K[i + 1], h = t1 - t0, u = clamp((s - t0) / h), u2 = u * u, u3 = u2 * u; return A * (2 * u3 - 3 * u2 + 1) + m[i] * h * (u3 - 2 * u2 + u) + B * (3 * u2 - 2 * u3) + m[i + 1] * h * (u3 - u2); };
    let sh0 = ''; const add = (id, fn, wear = {}) => Film.add(id, (g, s, sh, env) => { sh0 = id; g.save(); g.fillStyle = '#05060c'; g.fillRect(0, 0, 1600, 900); fn(g, s, sh, env, sh.t); g.restore(); Cel.film(g, sh.t, env, wear); });
    const cut = (s, L) => { let i = 0; while (i < L.length - 1 && s >= L[i + 1] - 1e-4) i++; return [i, s - L[i]]; };   // which take of a shot we are in, and its own second

    // ---- what she has on her --------------------------------------------------------------------------------------
    // Soot from the fire, the rain's grey on legs and belly, sand where she has lain. It lies on the skin at rest, so it goes with the body. o: { soot, wet, sand } 0 … 1
    const N = (x, y, s) => Deco.noise(x, y, s);
    function wornOn(H, o) {
        if (!H) return H; const { b, c } = H, cv = document.createElement('canvas'); cv.width = b.w; cv.height = b.h; const q = cv.getContext('2d'), im = q.createImageData(b.w, b.h), D = im.data, so = o.soot ?? 0, we = o.wet ?? 0, sa = o.sand ?? 0;
        for (let i = 0; i < b.w * b.h; i++) { if (!b.A[i] || (b.MAT && b.MAT[i])) continue; const X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], a = N(X * 0.016 + Y * 0.006, Y * 0.045 + (Z > 0 ? 0 : 9), 61), f = N(X * 0.05 - Y * 0.01, Y * 0.16 + Z * 0.05, 62), head = smooth(286, 300, X); let k = 0, C = null;
            const s = so * 0.26 * smooth(0.640, 0.655, a * 0.78 + f * 0.22) * (1 - head); if (s > 0.01) { k = s; C = [86, 66, 92]; }   // smears, as a shoulder rubs along a burnt wall: few, long, with an edge
            const w = we * smooth(2, -2, Y - 44 - 26 * (f - 0.5) - 14 * (a - 0.5)) * 0.24; if (w > k) { k = w; C = [112, 96, 124]; }   // to the hock, wet
            const d = sa * max(0.30 * smooth(0.650, 0.665, f * 0.5 + a * 0.5), 0.26 * smooth(2, -2, Y - 20 - 18 * (f - 0.5))) * (1 - 0.6 * head); if (d > k) { k = d; C = [214, 180, 146]; }
            if (k > 0) { const j = i * 4; D[j] = C[0]; D[j + 1] = C[1]; D[j + 2] = C[2]; D[j + 3] = 255 * k; } }
        q.putImageData(im, 0, 0); const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(cv, 0, 0, c.width, c.height); g.restore(); return H;
    }
    // her collar with the end of the lead they broke, over a dog already painted. swing: how far the stub swings
    function collar(g, K, cam, place, P, H, o = {}) {
        const C = Props.collar(P, place, { ring: -1.2, pull: [0.1, -1, 0.1], ...o }), R = C.ring, L = [R]; for (let i = 1; i <= 7; i++) { const u = i / 7; L.push([R[0] + (o.swing ?? 0) * 0.05 * u * u, max((place.y ?? 0) + 0.006, R[1] - 0.085 * u), R[2] + 0.012 * sin(u * 3) + (o.swing ?? 0) * 0.02 * u]); }
        const S = W.shoot([...C.things, ...(o.stub === 0 ? [] : Props.strap(L, { w: 0.013 }))], cam, { style: 'cel', mats: Props.mats('cel', cam), lamps: K.dogLamps, sky: K.dogSky ?? K.sky, res: o.res }); if (!S) return; W.veil(S, [Props.skinLayer(H, 0.02), ...(o.behind ?? [])]); const c = S.c, q = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }), G = c.getContext('2d'); q.getContext('2d').drawImage(c, 0, 0); G.save(); G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, c.width, c.height); G.filter = 'blur(0.8px)'; G.drawImage(q, 0, 0); G.restore(); S.put(g);   // the edge the dog's skin cuts in it is hard: softened by less than a pixel
    }

    // two bodies that belong together, each standing on the ground under itself. on: Outside.stand on the shore, nothing where the ground is flat
    const pairOn = (place, w, on) => { const q = M.both(place, w); if (!on) return q; const f = (p, dy) => ({ ...p, ...on(p.x, p.z, p.turn), y: O.land(p.x, p.z) + dy }); return { her: f(q.her, 0), pup: f(q.pup, (w.at?.y ?? 0) * U) }; };

    // a street's layer with its ground let go: at the push the toes go a finger under the asphalt, and there the ground would eat the paint and leave the line
    const groundless = (L, cam) => { const m = [[2, 0, 0], [2, 0, 6], [9, 0, -4]].map(([a, , c]) => { const r = cam.R, f = [-r[6], 0, -r[8]], l = hypot(f[0], f[2]) || 1, d = a + 2; return cam.at(cam.E[0] + f[0] / l * d - f[2] / l * c * 0.5, 0, cam.E[2] + f[2] / l * d + f[0] / l * c * 0.5); }), [A, B, C] = m.map(([x, y, z]) => [x, y, 1 / z]), det = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (abs(det) < 1e-6) return L; const kx = ((B[2] - A[2]) * (C[1] - A[1]) - (C[2] - A[2]) * (B[1] - A[1])) / det, ky = ((C[2] - A[2]) * (B[0] - A[0]) - (B[2] - A[2]) * (C[0] - A[0])) / det, k0 = A[2] - kx * A[0] - ky * A[1], D = Float32Array.from(L.D); for (let y = 0, i = 0; y < L.h; y++) { const q = k0 + ky * (L.box[1] + (y + 0.5) / L.res), dx = kx / L.res; let v = q + kx * (L.box[0] + 0.5 / L.res); for (let x = 0; x < L.w; x++, i++, v += dx) if (v > 0 && abs(D[i] * v - 1) < 0.03) D[i] = 1e9; } return { ...L, D }; };

    // ---- a frame of a place ----------------------------------------------------------------------------------------
    // o: { cam, K: what Outside gives, t, dogs: [{ place, P, who, coat, w: { her, pup, at } two of them (Moves), look: more for World.hound, worn, after(K, H, h) }], camB: the lens a moment later (the place streaks as the lens runs), cast: more shadows, more, mats, mid(K), front(K), t, flat: 1 on asphalt }
    function scene(g, env, o) {
        const { cam, K } = o, res = env.k, T = [performance.now()], tick = () => T.push(performance.now()), dogs = (o.dogs ?? []).filter(Boolean).map((d) => { const q = d.w ? pairOn(d.place, d.w, o.on) : null; return { ...d, q, z: cam.at(d.place.x, (d.place.y ?? 0) + 0.35, d.place.z)[2] }; }).filter((d) => d.z > -1.5).sort((a, b) => b.z - a.z);
        const cast = [...O.cast(dogs.flatMap((d) => (d.w ? [{ place: d.q.her, pose: d.w.her }, { place: d.q.pup, pose: d.w.pup, who: 'puppy' }] : [{ place: d.place, pose: d.P, who: d.who, coat: d.coat }]))), ...(o.cast ?? [])];
        const L = O.see(K, cam, { res, cast, more: o.more, mats: o.mats }); (o.camB ? Stadium.rush(L, o.camB, { most: 70, n: 9, ...o.rush }) : L).put(g); K.L = L; tick(); o.mid?.(K, L);
        const Lb = o.flat ? groundless(L, cam) : L, how = { style: 'cel', res, lamps: K.dogLamps ?? K.lamps, sky: K.dogSky ?? K.sky, haze: K.dogHaze, behind: [Lb, ...(o.behind ?? [])] };
        for (const d of dogs) { if (d.z < 0.2) continue; if (!d.w) { const H = W.hound(null, cam, d.place, d.P, { ...how, coat: d.coat, who: d.who, ...d.look }); if (!H) continue; if (d.worn) wornOn(H, d.worn); H.put(g); if (d.collar) collar(g, K, cam, d.place, d.P, H, { res, behind: [Lb], ...d.collar }); d.after?.(K, H); if (d.over !== 0) O.over(K, cam, d.place, { res, ...d.over })?.put(g); continue; }
            const H = W.hound(null, cam, d.q.her, d.w.her, { ...how, ...d.look }), h = W.hound(null, cam, d.q.pup, d.w.pup, { ...how, ...d.look, who: 'puppy' }); wornOn(H, d.worn ?? {}); wornOn(h, d.wornPup ?? d.worn ?? {}); Rig.together(g, [H, h].filter(Boolean), { shade: 0.5, color: [44, 22, 62], reach: 8, ...d.touch }); if (d.collar && H) collar(g, K, cam, d.q.her, d.w.her, H, { res, behind: [Lb, h && M.layer(h)].filter(Boolean), ...d.collar }); d.after?.(K, H, h, d.q); if (d.over !== 0) O.over(K, cam, d.place, { res, ...d.over })?.put(g); }
        tick(); K.front?.(g, cam, L, o.t ?? K.t ?? 0); o.front?.(K, L); tick(); if (Film.shared?.log !== 0) console.log(sh0, 'place', T[1] - T[0] | 0, 'dogs', T[2] - T[1] | 0, 'front', T[3] - T[2] | 0); return { K, L };
    }
    Film.shared ??= {};

    // ---- how they run -----------------------------------------------------------------------------------------------
    // As in section c1: 1180 of her units (4.85 m) a stride, one stride a beat: 9.7 m/s, and the ground goes under them by exactly that. A smaller dog takes more strides for it.
    const STEP = 1180, PACE = STEP * U, V = PACE / BT;
    // one of the pack: { x (metres, where she would be), z, coat, size, ph: its own step, w: with the puppy }, s: seconds → a dog for `scene`
    const runner = (d, s) => { const k = d.size ?? 1, u = s * V / (PACE * k) + (d.ph ?? 0), P = d.w ? null : Run.pose(u, STEP); return { ...d, place: { x: d.x + V * s, y: d.y ?? 0, z: d.z, turn: d.turn ?? 0, size: k }, ...(d.w ? { w: carry(u, d.w === 1 ? {} : d.w) } : { P }), over: 0 }; };
    // she carries it by the scruff at a run: it hangs on the far side of her jaws, so her muzzle stays whole over its neck; it swings a little late (Film.shared.carry of section c1, the same hold)
    const carry = (u, o = {}) => { const w = M.carried(Run.pose(u, STEP, o.pose), { u, k: 0.15, ...o }), p = w.pup, h = p.hang, [a, b, c] = o.grip ?? [0, -8, -4], at = (d) => sin((u - d) * TAU), leg = (q, d, f = 1) => ({ ...q, swing: (q.swing ?? 0) + 0.26 * f * at(d), fold: (q.fold ?? 0) - 0.20 * f * at(d + 0.12), paw: (q.paw ?? 0) + 0.34 * f * at(d + 0.24) });   // what hangs loose comes late, joint after joint, no two legs together
        return { ...w, pup: { ...p, fr: leg(p.fr, 0.10), fl: leg(p.fl, 0.19, 0.8), hr: leg(p.hr, 0.28, 0.9), hl: leg(p.hl, 0.40, 0.7), tail: p.tail.map((e, i) => [e[0] + 0.16 * at(0.2 + i * 0.07), (e[1] ?? 0) + 0.10 * at(0.3 + i * 0.07)]), ear: [p.ear[0] + 0.12 * at(0.3), (p.ear[1] ?? 0) + 0.3 * at(0.35)], head: [p.head[0] + 0.3 + 0.07 * at(0.15), p.head[1], (p.head[2] ?? 0) + 0.05 * at(0.4)], hang: { ...h, at: [h.at[0] + a, h.at[1] + b, (h.at[2] ?? 0) + c], turn: [h.turn[0] + (o.tip ?? -0.52), h.turn[1], h.turn[2]] }, ...o.pup } }; };
    // the lamps of a street over one dog: those that reach it, and the night that fills it up between two of them
    const underLamps = (K, x, z, o = {}) => { const L = K.lampsAt(x - 16, x + 16), at = L.map((p) => [p, exp(-(((p[0] - x) / 4.2) ** 2) - (((p[2] - z) / 7) ** 2))]), sum = min(1, at.reduce((a, q) => a + q[1], 0)); return { lamps: [...at.filter((q) => q[1] > 0.02).map(([p]) => ({ at: p, to: [p[0], 0, p[2]], cone: 1.05, color: '#ffc888', power: 2.6, reach: 4.6 })), { dir: [-0.94, 0.30, -0.1], color: '#ff7a3c', power: 0.5 }, { dir: [0.1, 1, 0.3], color: '#8a80d8', power: 0.22 }], haze: { color: o.night ?? '#1d1546', k: lerp(o.dark ?? 0.50, o.lit ?? 0.06, smooth(0.05, 0.75, sum)) }, sum }; };
    // the back of an eye gives the light back when it looks into the lens: two discs, k 0 … 1
    function eyeshine(g, cam, d, k, L) { const P = d.w ? d.w.her : d.P, pl = d.w ? M.both(d.place, d.w).her : d.place; for (const s of [-1, 1]) { const e = W.from(pl, Rig.mouth(P, 50, 0.9, undefined, 12.6 * s)), f = W.from(pl, Rig.mouth(P, 59.5, 0.7, undefined, 23 * s)), n = f.map((v, i) => v - e[i]), l = hypot(...n), c = cam.E.map((v, i) => v - e[i]), m = hypot(...c), a = (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) / l / m, q = k * smooth(0.28, 0.72, a); if (q < 0.03) continue; const [x, y, z] = cam.at(...e), r = 0.0108 * (d.place.size ?? 1) * cam.f / z; if (L && W.deep(L, x, y) < z - 0.4) continue; g.save(); g.globalCompositeOperation = 'screen'; const G = g.createRadialGradient(x, y, 0, x, y, r * 5); G.addColorStop(0, `rgba(210,255,190,${0.75 * q})`); G.addColorStop(0.16, `rgba(150,235,170,${0.42 * q})`); G.addColorStop(1, 'rgba(40,120,110,0)'); g.fillStyle = G; g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(236,255,214,${0.95 * q})`; g.beginPath(); g.ellipse(x, y, r * 0.78, r * 0.92, 0, 0, TAU); g.fill(); g.restore(); } }

    // ==== THE ROAD ======================================================================================================
    // Everybody runs to the right. She carries the puppy (its scruff on the far side of her jaws), her collar with the stub of the lead on.
    // The pack that came through the wall, each with its own coat, size, step and place: x metres ahead of her, z towards us.
    const PACK = [{ x: 0, z: 0.1, w: 1, worn: { soot: 1, wet: 0.5 }, collar: { ring: 0.2 } }, { x: -2.35, z: -0.75, coat: 'brindle', ph: 0.30, size: 1.04 }, { x: 1.95, z: -1.35, coat: 'black', ph: 0.65 }, { x: -1.0, z: -2.0, coat: 'fawn', ph: 0.12, size: 0.94 }, { x: 3.75, z: -0.55, coat: 'blue', ph: 0.83, size: 0.97 }, { x: -4.3, z: -1.7, coat: 'red', ph: 0.47 }, { x: 0.85, z: -3.2, coat: 'blue', ph: 0.55, size: 0.9 }, { x: -3.2, z: 0.95, coat: 'black', ph: 0.18, size: 0.86 }, { x: 5.6, z: -2.2, coat: 'red', ph: 0.05, size: 0.92 }, { x: -6.2, z: -0.2, coat: 'fawn', ph: 0.72, size: 1.06 }, { x: 2.9, z: -3.9, coat: 'brindle', ph: 0.36, size: 0.8 }];

    // C17 · 4.0 s, 8 beats: OUT. An avenue with nobody in it.
    // a (2 beats) 58 mm, a hand over the asphalt, running beside them at 9.7 m/s: paws, the worn white line under them, water that jumps. Her forepaw lands on each beat.
    // b (6 beats) 30 mm at her height, across the road: she with the puppy, then the lens falls back and there are eleven of them. The lamps stand 19.4 m apart on each side, by turns: one goes over them on beats 2, 4, 6 and 8, and between two of them the night fills them up.
    // Far to near: the glow of the fire over the roofs · fronts, streaked by the lens that runs · the far pavement, its lamps · the pack, far ones first · the light round the lamps.
    add('C17', (g, s, sh, env, t) => {
        const b = s / BT, two = b < 2, X = V * s;
        if (two) {
            const zl = -3.45, lens = (q) => { const x = V * q; return W.look([x + 0.36 + 0.10 * sin(q * 3), 0.12, zl + 2.05], [x + 0.16 + 0.10 * sin(q * 3), 0.12, zl], { mm: 58, cy: 550 }); }, cam = lens(s), K = O.avenue({ x: X, t, gap: 4 * PACE, off: PACE, far: 90 }), P0 = [{ x: 0, z: zl, w: 1, worn: { soot: 0.6, wet: 1 } }, { x: 1.35, z: zl - 0.95, coat: 'black', ph: 0.6 }, { x: -1.25, z: zl - 0.7, coat: 'brindle', ph: 0.33 }, { x: 0.35, z: zl - 1.9, coat: 'fawn', ph: 0.8, size: 0.94 }, { x: 2.3, z: zl + 0.25, coat: 'blue', ph: 0.15 }];
            const wet = (K2) => { for (const d of P0.slice(0, 3)) for (const [i, k] of ['fr', 'fl', 'hr', 'hl'].entries()) { const [on, , fx] = Run.STAND[k], now = s / BT + (d.ph ?? 0); for (let n = floor(now) - 1; n <= floor(now); n++) { const t0 = (n + on - (d.ph ?? 0)) * BT; if (s < t0 || s - t0 > 0.6) continue; Blaze.splash(g, cam, { at: [d.x + V * t0 + (fx - 205) * U, 0.004, d.z + (i % 2 ? -1 : 1) * (i < 2 ? 5.5 : 15) * U], t0, r: 0.05 + 0.03 * fr(n * 0.37 + i * 0.7), v: [V * 0.25, 0, 0.4], seed: n * 4 + i, tones: { deep: '#4a3252', body: '#7a5a74', lit: '#c39aa2', top: '#ffe6cc' } }, s, { res: env.k, layers: [K2.L] }); } } };
            scene(g, env, { flat: 1, cam, camB: lens(s + 1 / 40), K, t, dogs: P0.map((d) => { const l = underLamps(K, d.x + X, d.z); return { ...runner(d, s), look: { lamps: l.lamps, haze: l.haze } }; }), front: wet }); return;
        }
        const q = (b - 2) / 6, back = (v) => smooth(0.05, 0.95, (v / BT - 2) / 6), lens = (v) => { const k = back(v), x = V * v; return W.look([x + lerp(0.55, -0.2, k), lerp(0.62, 1.0, k), lerp(2.9, 5.3, k)], [x + lerp(0.38, -0.35, k), lerp(0.66, 0.95, k), -1], { mm: lerp(33, 28, k), cy: lerp(500, 560, k) }); }, cam = lens(s), K = O.avenue({ x: X, t, gap: 4 * PACE, off: 0 });
        scene(g, env, { flat: 1, cam, camB: lens(s + 1 / 40), K, t, dogs: PACK.map((d) => { const l = underLamps(K, d.x + X, d.z); return { ...runner(d, s), look: { lamps: l.lamps, haze: l.haze } }; }) });
    });

    // C18 · 2.5 s, 5 beats: WHAT HE BOUGHT, and the pack across it.
    // Lens: 25 mm on the pavement, walking at 5 m/s before the glass: the watch, the car and the cups go by once each; the pack, behind our back, overtakes us in the panes. Nobody of them stands in the street itself.
    // 0 the watch, the first two go over it · 1 – 2 (beats) she with the puppy, over the dark between the watch and the car · 2 – 3 the car, five of them along its flank · 4 – 5 the cups, the last ones.
    add('C18', (g, s, sh, env, t) => {
        const lens = (q) => { const x = 0.2 + 5.2 * q; return W.look([x, 0.94, 1.95], [x + 0.30, 1.06, -1.2], { mm: 25 }); }, cam = lens(s), X = 0.2 + 5.2 * s, K = O.windows({ x: X, t, cam }), L = O.see(K, cam, { res: env.k }); Stadium.rush(L, lens(s + 1 / 80), { most: 40, n: 21 }).put(g); K.L = L; K.front(g, cam, L, t);
        const row = PACK.map((d, i) => ({ ...d, x: [-0.6, 2.9, 1.2, -2.6, 4.6, -4.3, -1.6, -6.0, 5.8, -7.6, -9.2][i] - 0.9, z: 2.45 + [0, 0.7, 0.35, 0.5, 0.15, 0.2, 1.1, 0.6, 0.9, 0.3, 0.8][i], ph: d.ph ?? 0 }));
        O.reflect(g, K, cam, L, (q, m) => { for (const d of row.map((e) => runner(e, s)).sort((a, b) => b.place.z - a.place.z)) { const px = m.at(d.place.x, 0.4, d.place.z); if (px[0] < -500 || px[0] > 2100) continue; const how = { style: 'cel', res: env.k, lamps: K.dogLamps, sky: K.sky, coat: d.coat }; if (d.w) { const z = M.both(d.place, d.w), H = W.hound(q, m, z.her, d.w.her, how); W.hound(q, m, z.pup, d.w.pup, { ...how, who: 'puppy', behind: [H && M.layer(H)].filter(Boolean) }); } else W.hound(q, m, d.place, d.P, how); } });
    });

    // C19 · 1.5 s, 3 beats: HER POSTER. It is the frame of the race itself: gold, deco, the leap. They go through it.
    // Lens: 25 mm, low in the road before it, drawing back a little. 0 – 0.26 the sheet, whole; a fist of light and a bulge where a chest is coming · 0.26 («down») she comes through her own breast with the puppy in her mouth · the others at 0.33, 0.35, 0.40, 0.42, 0.44, 0.49 s, each through its own hole ·
    // 1.0 (beat 2) the first are past us on both sides · strips curl and shake, scraps turn over in the air.
    add('C19', (g, s, sh, env, t) => {
        const T0 = Song.at.tear2 - sh.a, D = 0.9, tear = clamp((s - T0) / D + 1e-4, 0, 1), ZL = 8.3 + 1.9 * max(0, s - T0) * smooth(0, 0.25, s - T0), cam = W.look([0.35, 0.85, ZL], [0.05, 3.2 - 0.3 * (ZL - 8.3), 0], { mm: 25 }), K = O.billboard({ t, tear: s < T0 ? 0 : max(tear, 1e-3), at: max(0, s - T0) }), VZ = 9.2, G9 = 9.8;
        const dogs = [...O.HOLES, ...O.HOLES.slice(0, 6).map((h, i) => ({ ...h, x: h.x + 0.25 * (i % 2 ? 1 : -1), t: h.t + [0.40, 0.33, 0.45, 0.62, 0.50, 0.38][i] })), ...O.HOLES.slice(0, 3).map((h, i) => ({ ...h, x: h.x - 0.3 * (i % 2 ? 1 : -1), t: h.t + 0.74 + 0.1 * i }))].map((h, i) => { const ti = T0 + h.t * D, a = s - ti, y0 = max(0.12, h.y - 0.52), land = sqrt(2 * y0 / G9), z = VZ * a - 0.2, side = [-0.10, -0.20, 0.20, -0.30, 0.26, -0.12, 0.30, 0.22, -0.26, 0.12, -0.16, 0.3, -0.3, -0.2, 0.1, 0.3][i], y = a < 0 ? y0 - 0.5 * a * a * 6 - 0.25 * -a : max(0, y0 - 0.5 * G9 * a * a), u = a < land ? 0.80 + 0.20 * clamp((a + 0.12) / (land + 0.12)) : 1 + (a - land) / BT * 1.05, coat = [undefined, 'fawn', 'blue', 'black', 'red', 'brindle', 'fawn', 'brindle', 'red', 'black', 'blue', 'fawn', 'red', 'black', 'fawn', 'brindle'][i];
            if (z < -1.6 || z > ZL - 0.5) return null; const place = { x: h.x + side * max(0, z) * 0.45, y, z, turn: PI / 2 - side * 0.5, slope: a < land ? lerp(0.16, -0.30, clamp((a + 0.1) / (land + 0.1))) : 0, size: [1, 1, 0.95, 0.92, 1.03, 0.98, 0.86][i % 7] }; return { place, coat, over: 0, ...(i ? { P: Run.pose(u, 1000) } : { w: carry(u, { k: 0.1 }), worn: { soot: 1, wet: 0.5 } }) }; });
        scene(g, env, { flat: 1, cam, K, t, dogs });
    });

    // C20 · 4.0 s, 8 beats: FROM ABOVE. «Nation».
    // Lens: 24 mm, 13 m over the street, going with them and rising to 46 m. A pack of a hundred comes along the avenue; at each crossing more come down both side streets, and the first of each stream turns the corner on a beat: 1, 2, 3 …; at the end the avenue is full from wall to wall.
    const CITY = () => { const X0 = -34, S = Array.from({ length: 14 }, (_, i) => ({ i, w: O.street(i) })).map((q) => ({ ...q, x: q.w.at(192).x })).filter((q) => q.x > X0 - 45 && q.x < X0 + 122).sort((a, b) => a.x - b.x); let n = 0; for (const q of S) q.T = q.x < X0 + 4 ? -1 - (X0 + 4 - q.x) / 20 : BT * ++n; return { X0, S }; }; let city0 = null;
    const flood = (t) => { const { X0, S } = (city0 ??= CITY()), v = 14.5, h = (k, i) => Deco.hash(k, i, 41), L = [], one = (k) => ({ u: t / 0.36 + h(k, 3) * 9, coat: [0, 1, 2, 3, 4, 5, 6, 3, 1, 4][floor(h(k, 4) * 10)], size: 0.72 + 0.48 * h(k, 6) });
        const inRiver = (x, off) => ({ x, y: 0, z: O.river(x) + off, turn: atan2(-(O.river(x + 0.5) - O.river(x)), 0.5) });
        for (let k = 0; k < 330; k++) { const gap = 0.30 * k * (0.8 + 0.4 * h(k, 1)); L.push({ ...inRiver(X0 + 22 + v * (0.97 + 0.05 * h(k, 8)) * t - gap, (h(k, 2) + h(k, 5) - 1) * lerp(3.6, 9, smooth(0, 40, gap))), ...one(k) }); }
        for (const [j, q] of S.entries()) for (let k = 0; k < 360; k++) { const id = 1000 * (j + 1) + k, lag = 0.0145 * k * (0.75 + 0.5 * h(id, 1)), sm = q.w.mouth + v * (0.94 + 0.08 * h(id, 8)) * (t - q.T) - lag * v, wide = lerp(3.6, 11, smooth(q.w.mouth, q.w.mouth + 34, sm)); if (sm < 4 || sm > q.w.long - 4) continue; L.push({ ...q.w.at(sm, (h(id, 2) + h(id, 5) - 1) * wide), ...one(id) }); }
        return L; };
    add('C20', (g, s, sh, env, t) => {
        const X = -34 + 20 + 12.2 * s, k = smooth(0, 1, s / sh.len), z = O.river(X), h = lerp(13, 46, k), cam = W.look([X - lerp(9, 12, k), h, z + lerp(5, 20, k)], [X + lerp(3, 4, k), 0, z - lerp(1, 3, k)], { mm: 24, up: [lerp(0.10, 0.22, k), 1, 0] }), K = O.city({ t, herd: flood(s), about: [X, 0, z], span: lerp(90, 160, k) }); K.mats.herd.lit = 0.10;
        scene(g, env, { cam, K, t, dogs: [] });
    });

    // C21 · 2.5 s, 5 beats: THE WALL.
    // Lens: 82 mm at her chest's height, going back before them a little slower than they come: they grow. She in the middle, half a length ahead, the puppy hanging at one side of her jaws, her muzzle free over it. Behind her sixteen of the pack by themselves, then two hundred and thirty: the whole street of them.
    // Light: the lamps of the avenue go over them, one a beat; the fire is behind. When a lamp has gone by, what is left of them is a lit edge and their eyes: they take the light of our lens and give it back, each when its head comes round.
    const FRONT = [{ x: 0, z: 0.05, w: { grip: [-3, -13, -9], tip: -0.30 }, worn: { soot: 1, wet: 0.5 }, collar: { ring: -0.4, stub: 0 } }, ...[[-1.0, -1.05, 'black', 0.42, 1], [-1.3, 1.0, 'brindle', 0.7, 1.03], [-2.3, -0.45, 'fawn', 0.15, 1.05], [-2.6, 1.75, 'blue', 0.9, 0.95], [-2.4, -1.95, 'red', 0.62, 0.98], [-3.6, 0.55, 'red', 0.35, 1.05], [-4.0, -1.35, 'blue', 0.05, 1.02], [-4.3, 2.55, 'fawn', 0.5, 1], [-4.4, -2.8, 'brindle', 0.8, 1], [-5.4, 1.35, 'black', 0.22, 1.08], [-5.8, -0.35, 'fawn', 0.95, 1.1], [-6.2, -2.2, 'black', 0.4, 1.02], [-7.2, 3.3, 'red', 0.28, 1.04], [-7.4, 0.75, 'brindle', 0.55, 1.1], [-7.9, -3.6, 'fawn', 0.1, 1.05], [-8.3, -1.15, 'blue', 0.75, 1.1]].map(([x, z, coat, ph, size]) => ({ x, z, coat, ph, size }))];
    add('C21', (g, s, sh, env, t) => {
        const X = V * s, lx = 9.4 + 7.7 * s, cam = W.look([lx, 0.60, 0.32], [lx - 60, 1.3, -1.5], { mm: 82, cy: 470 }), K = O.avenue({ x: lx, t, left: 300, right: 12, gap: 2 * PACE, off: PACE }), h = (k, i) => Deco.hash(k, i, 57), crowd = []; for (let k = 0; k < 230; k++) { const x = -9.4 - 50 * h(k, 1) ** 1.45; crowd.push({ x: X + x, y: 0, z: (h(k, 2) - 0.5) * 12.4, turn: 0, coat: [1, 2, 3, 4, 5, 6, 3, 1][floor(h(k, 3) * 8)], size: 0.86 + 0.3 * h(k, 4), u: s / BT + h(k, 5) }); }
        const d1 = (d) => runner(d, s), list = FRONT.map((d) => { const l = underLamps(K, d.x + X, d.z, { dark: 0.62, lit: 0.04 }); return { ...runner(d, s), look: { lamps: [...l.lamps, { dir: [-0.8, 0.35, 0.45], color: '#ff8a44', power: 0.8 }, { dir: [-0.8, 0.35, -0.45], color: '#ff8a44', power: 0.8 }], haze: l.haze }, after: () => eyeshine(g, cam, d1(d), (d.w ? 0.35 : 1) * lerp(0.95, 0.35, l.sum), null) }; });
        scene(g, env, { cam, K: O.crowd(K, crowd), t, dogs: list, flat: 1, mid: (K2, L) => { for (let k = 0; k < crowd.length; k++) { const c = crowd[k], b = fr(t * 1.4 + h(k, 7)); if (h(k, 6) > 0.55 || b > 0.5) continue; const [x, y, z] = cam.at(c.x + 0.56 * c.size, 0.655 * c.size + 0.05 * sin(c.u * TAU), c.z); if (W.deep(L, x, y) < z - 0.5) continue; const r = max(0.7, 0.012 * cam.f / z), a = sin(PI * b * 2) * 0.8; g.fillStyle = `rgba(205,255,190,${a})`; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * 0.029 * cam.f / z, y, r, 0, TAU); g.fill(); } } } });
    });

    // C22 · 1.5 s, 3 beats: THE RIDGE. Behind them, where the track is, the whole horizon glows: a ring of fire, small, and the plain it lights.
    // Lens: 36 mm, all but still, under two metres over the grass just past the crest (x 654.6), looking back to the ring 1500 m away. They come up from behind the edge on the left and go along it: the light behind them, their shaded side to us.
    // 0 two are up already · 0.26 (burn3) the fire breathes in · 0.5 (beat) she, and the puppy on its own feet beside her, three bounds to her one · 1.5 the last ones.
    add('C22', (g, s, sh, env, t) => {
        const cx = 654.6 - 0.25 * s, cz = 0.4 - 0.5 * s, cam = W.look([cx, O.fields(654.6, 0) + 1.86, cz], [600, 44.75, -2.6 - 0.5 * s], { mm: 36, cy: 570 }), v = 8.2, H = -1.36, way = (d) => { const z = 5.4 - d * -sin(H), x = 645.0 + d * cos(H) + 0.6 * smooth(-4, 6, d), e = 0.4; return { x, z, y: O.fields(x, z), turn: H, slope: atan2(O.fields(x + cos(H) * e, z + sin(H) * e) - O.fields(x - cos(H) * e, z - sin(H) * e), 2 * e) }; };
        const who = [[2.6, 0, 'black', 0.3], [0.2, 0.5, 'fawn', 0.62], [-2.3, -0.2, null, 0], [-5.1, 0.7, 'brindle', 0.15], [-6.6, -0.6, 'blue', 0.8], [-8.4, 0.3, 'red', 0.45], [-10.0, 0.9, 'fawn', 0.05]].map(([d, off, coat, ph]) => { const p = way(d + v * s), P = Run.pose(s * v / (1060 * U) + ph, 1060); return { place: { ...p, x: p.x - off, y: O.fields(p.x - off, p.z) }, P, coat: coat ?? undefined, ...(coat ? {} : { worn: { soot: 1, wet: 0.5 }, collar: { ring: -0.6 } }) }; }), pp = way(-3.1 + v * s), pup = M.pupRun(0.3 + s * v / (236 * U), { stride: 236, clumsy: 0.8 }), K = O.country({ t, cam, herd: [], bare: Array.from({ length: 16 }, (_, i) => { const p = way(-3 + i * 1.2); return [p.x + 0.5, p.z, 1.15]; }) });
        const dark = { lamps: [{ dir: [-0.62, 0.66, 0.42], color: '#ffb060', power: 2.6 }, { dir: [-0.9, 0.3, -0.3], color: '#ff8a44', power: 1.2 }], front: 0.02, rimLight: 1, haze: { color: '#2c0f34', k: 0.30 } }; for (const d of who) d.look = dark;
        const burn = s - 0.26, ring = Array.from({ length: 40 }, (_, i) => [O.OVAL[0] + 150 * cos(i / 40 * TAU), 6, 170 * sin(i / 40 * TAU)]);
        scene(g, env, { cam, K, t, mid: (K2, L) => { Blaze.far(g, cam, { line: ring, closed: 1, h: 17 * (1 + 0.5 * exp(-max(0, burn) * 3) * smooth(-0.04, 0.04, burn)), wide: 12, k: 1, seed: 4 }, t, { res: env.k, layers: [L] }); Blaze.smoke(g, cam, { at: [O.OVAL[0] - 40, 26, 30], w: 60, d: 60, r: 8, grow: 0.62, life: 66, rate: 0.55, rise: 6.6, seed: 5 }, t + 60, { res: env.k, lobes: 1, layers: [L], tones: Blaze.SMOKE.far, air: 0.6, light: [{ at: [O.OVAL[0], 0, 0], k: 1.5, reach: 170 }] }); }, dogs: [...who, { look: dark, place: { ...pp, x: pp.x + 0.6, y: O.fields(pp.x + 0.6, pp.z) }, P: pup, who: 'puppy', worn: { soot: 1 } }] });
    });

    // ==== THE ENDING ====================================================================================================
    // One shore (Outside.shore): they come from the land (z large) to the water (−z). With the lens looking along −x they go to the right; only the puppy ever goes left.
    // Five others get here; their coats are the same from C32 to C37. She limps on the right hind leg (towards a lens on +x). Speeds: a trot 2.4 m/s, her walk 0.55 m/s, the puppy at full stretch 3.4 m/s.
    const FIVE = ['blue', 'fawn', 'black', 'red', 'brindle'], SEA = -PI / 2, LAND = PI / 2, crest = (x) => O.crestZ(x);
    // a dog that has gone on by its pose's own `go`, set on the ground where that brings it
    const walked = (b, P, more) => { const q = M.at({ x: b.x, z: b.z, turn: b.turn, y: 0 }, P); return O.stand(q.x, q.z, q.turn, more); };
    const beach = (g, env, o) => scene(g, env, { on: O.stand, ...o, K: O.shore({ cam: o.cam, dawn: o.dawn, t: o.t, prints: o.prints, wind: o.wind ?? 1, gulls: o.gulls ?? 1, tufts: o.tufts, bare: o.bare, tread: o.tread ?? (o.dogs ?? []).filter(Boolean).map((d) => [d.place.x, d.place.z, d.who === 'puppy' ? 0.3 : 0.55, 0.9]), ...o.more2 }) });
    const DUST = { soot: 1, wet: 0.7, sand: 0.35 }, SANDY = { soot: 0.8, wet: 0.4, sand: 1 };

    // C32 · 2.0 s, 4 beats: the way through the grass, grey. THE GAP.
    // Lens: 58 mm at the height of a wrist (0.17 m), two metres from the path, still: what passes, passes; what stays behind, stays in the picture. Cut at the belly: paws only.
    // 0.0 four of them are already crossing, two in step with nobody · 0.5 (beat) the red one's hind legs leave · 0.45 hers come in from the left, slow, the right hind one held up, the small ones close beside them ·
    // 1.0 the small ones have the pace of the others: they draw ahead · 1.5 (beat) they leave the picture on the right · 2.0 she is alone in it, one more step, the paw that does not come down.
    // Far to near: hollows in the mist · grass · the others · her · the puppy · two dark tufts at the lens.
    add('C32', (g, s, sh, env, t) => {
        const z0 = 71, x0 = O.trailX(z0), y0 = O.land(x0, z0), cam = W.look([x0 + 2.0, y0 + 0.17, z0 + 0.12], [x0 - 3, y0 + 0.13, z0 - 0.1], { mm: 58, cy: 560 }), go = (zs, x, P) => walked({ x: x0 + x, z: zs, turn: SEA }, P);
        const fast = [[1.3, -0.62, 'blue', 0.1], [0.75, 0.12, 'fawn', 0.62], [-0.15, -0.7, 'black', 0.33], [-0.75, 0.0, 'red', 0.85], [-1.4, -0.45, 'brindle', 0.5]].map(([a, x, coat, u0]) => { const u = u0 + s / 0.5, P = M.trot(u, { life: s + u0 * 7 }); return { P: { ...P, go: P.go - 296 * u0 }, x, coat, z: z0 - a }; }).map((d) => ({ place: go(d.z, d.x, d.P), P: d.P, coat: d.coat }));
        const hu = 0.3 + s / 0.95, her = M.walk(hu, { limp: 'hr', touch: 0.12, life: s + 3 }), pu = 0.2 + bend([[0, 0], [0.7, 1.75], [1.2, 3.2], [2.1, 6.4]], s), pup = M.pupTrot(pu, { life: s });
        beach(g, env, { cam, t: 10 + s, dawn: 0.04, dogs: [...fast, { place: go(z0 + 1.95, -0.10, { ...her, go: her.go + 90 * s }), P: her, worn: DUST, collar: { swing: sin(t * 6) } }, { place: go(z0 + 1.62, 0.30, pup), P: pup, who: 'puppy', worn: DUST }], bare: [[x0, z0, 1.35], [x0 + 1.2, z0, 1.5], [x0, z0 + 2.4, 1.2], [x0, z0 - 2.4, 1.2], [x0 - 3.2, z0 + 1.0, 1.8], [x0 - 3.4, z0 - 1.4, 1.8]], tufts: [{ x: x0 + 1.25, z: z0 + 0.62, R: 0.25, h: 0.34, light: 0.05 }, { x: x0 + 1.2, z: z0 - 0.6, R: 0.2, h: 0.28, light: 0.05 }, { x: x0 - 1.35, z: z0 + 0.7, R: 0.7, h: 0.6, light: 0.4 }, { x: x0 - 1.6, z: z0 - 1.1, R: 0.8, h: 0.7, light: 0.5 }], prints: O.prints([[x0 - 0.1, z0 + 4], [x0 + 0.05, z0], [x0 - 0.1, z0 - 4]], { who: 'run', seed: 'c32' }).pieces });
    });

    // C33 · 1.67 s: the top of the dune. THE LOOK BACK.
    // a (0 – 0.75) 46 mm, low behind them on the land side: five and a small one in a line against the first light, the sea before them. The puppy arrives, stops, looks at the sea; at 0.42 its head comes round, over its shoulder, past us.
    // b (0.75 – 1.67) 60 mm from the crest, over the puppy's back: the way they came, and far down it a small white shape that takes one more step, stops, and lets its head sink. Hold.
    const FALLEN = { x: O.trailX(64), z: 64 }, WAY = [[O.trailX(61.5), 61.5, 1.2], [O.trailX(60), 60, 1.2],  [O.trailX(58), 58, 1.2], [O.trailX(55.5), 55.5, 1.2], [O.trailX(53), 53, 1.3], [O.trailX(50.5), 50.5, 1.4], [O.trailX(48), 48, 1.5]];
    add('C33', (g, s, sh, env, t) => {
        const [k, q] = cut(s, [0, 0.75]), zc = crest(0);
        if (!k) {
            const top = O.land(-0.2, zc), cam = W.look([0.75, top + 0.62, zc + 4.7 - 0.15 * s], [-0.25, top + 0.52, zc], { mm: 46, cy: 560 }), row = [-1.75, -1.05, 0.62, 1.2, 1.95];
            const dogs = row.map((x, i) => { const P = i === 4 ? M.walk(0.2 + min(s, 0.62) / 0.95, { life: s }) : M.stand(s + i * 2.3, { alert: 0.3 + 0.15 * i, look: 0.1 * (2 - i) }), zz = crest(x) + 0.25 + 0.2 * sin(i * 2.2) + (i === 4 ? 0.9 : 0); return { place: walked({ x, z: zz, turn: SEA + [0.3, 0.18, -0.12, -0.2, -0.34][i] }, P), P, coat: FIVE[i] }; });
            const st = 0.34, run = s < st, p0 = run ? M.pupTrot(1.0 + (s - st) / 0.34, { life: s }) : M.pupStand(s - st, { alert: 0.8, life: s }), P = run ? { ...p0, go: p0.go - 124 } : M.glance(p0, ease(0.40, 0.66, s) * 1.2, 1, 0.05);
            beach(g, env, { cam, t: 14 + s, dawn: 0.3, dogs: [...dogs, { place: walked({ x: -0.25, z: zc + 0.7, turn: SEA - 0.25 }, P), P, who: 'puppy', worn: DUST }], bare: [[0, zc, 3.2], [0.4, zc + 3, 1.6]], tufts: [{ x: 1.75, z: zc + 3.1, R: 0.35, h: 0.5, light: 0.2 }, { x: -1.0, z: zc + 2.9, R: 0.3, h: 0.36, light: 0.2 }, { x: -2.6, z: zc + 0.6, R: 0.6, h: 0.6, light: 0.5 }] });
        } else {
            const x = -0.3, py = O.land(x, zc), cam = W.look([x + 0.30, 14.05, 46.1], [FALLEN.x, O.land(FALLEN.x, FALLEN.z) + 0.35, FALLEN.z], { mm: 60, cx: 1000, cy: 330 }), W0 = 0.3 / 1.05 + 0.35, w = min(q, 0.3) / 1.05 + 0.35, P = q < 0.3 ? M.walk(w, { limp: 'hr', touch: 0.12, life: q + 5 }) : M.lieDown(0.02 + 0.28 * ease(0, 0.95, q - 0.3), { mood: 'lame', life: q + 5 }), step = { ...P, go: (q < 0.3 ? P.go : M.walk(W0, { limp: 'hr', touch: 0.12 }).go + (P.go ?? 0)) - 138 * W0 };
            const pup = M.pupStand(q + 1, { alert: 1, life: q + 1, pose: { neck: [0.0, 0.05], ears: [0.35, 0.8] } });
            beach(g, env, { cam, t: 14.75 + q, dawn: 0.34, dogs: [{ place: walked({ x: FALLEN.x, z: FALLEN.z, turn: SEA + 0.5 }, step), P, worn: DUST, collar: { stub: 0 } }, { place: O.stand(x + 0.75, 48.7, LAND + 0.1), P: pup, who: 'puppy', worn: DUST }], bare: [[x + 0.5, 48, 1.8], [x + 0.3, 46.8, 1.5], [FALLEN.x, FALLEN.z, 1.7], ...WAY] });
        }
    });

    // C34 · 3.83 s, the chorus. IT GOES BACK. To the left, against everybody.
    // a (0 – 1.33) 36 mm beside it, half a metre high, running with it down the grass. 0 (the chorus) it is in the air · 0.83 (beat) its chin in the sand, the rump over it · 1.33 up again and off, still crooked.
    // b (1.33 – 2.33) 50 mm at her eyes' height: she is on her elbows, the head hanging. It comes in from the right without braking · 1.83 (beat) its head has gone in under her chin and lifts it; her eye opens.
    // c (2.33 – 3.83) 46 mm, wider: it has her by the scruff and pulls backwards with its whole small weight: 2.45 – 2.8 a pull that hardly moves her · 2.83 (beat) the second, and this time she pushes too: the forelegs first; at the cut her rump is leaving the ground.
    add('C34', (g, s, sh, env, t) => {
        const [k, q] = cut(s, [0, at(44.75) - sh.a, at(45.25) - sh.a]);
        if (!k) {
            const fall = at(44.5) - sh.a, F = { x: O.trailX(55), z: 54.6 }, T0 = fall - 0.2, P = q < T0 ? M.pupRun(0.45 + (q - T0) / 0.27, { stride: 230, clumsy: 0.9 }) : M.pupTumble(bend([[T0, 0], [fall, 0.34], [fall + 0.12, 0.52], [fall + 0.2, 0.9], [1.4, 1.42]], q) / 1.7), g0 = M.pupRun(0.45, { stride: 230, clumsy: 0.9 }).go, R = { ...P, go: q < T0 ? P.go - g0 : P.go };
            const pl = walked({ x: F.x, z: F.z, turn: LAND }, R), zz = F.z + bend([[0, -2.3], [T0, 0.05], [fall + 0.1, 0.75], [1.4, 0.95]], q), cx = O.trailX(55), cam = W.look([cx + 1.75, O.land(cx, zz) + 0.60, zz - 0.25], [cx - 3, O.land(cx, zz) + 0.02, zz + 0.25], { mm: 36, cy: 470 });
            beach(g, env, { cam, t: 18 + s, dawn: 0.46, dogs: [{ place: pl, P: R, who: 'puppy', worn: DUST }], bare: [[cx, 52.6, 1.0], [cx, 54.6, 1.1], [cx, 56.4, 0.9], [cx + 1.6, zz - 0.4, 1.2]], tufts: [{ x: cx + 0.85, z: 55.9, R: 0.22, h: 0.36, light: 0.05 }, { x: cx + 0.9, z: 53.0, R: 0.2, h: 0.32, light: 0.05 }] });
        } else {
            const place = O.stand(FALLEN.x, FALLEN.z, SEA + 0.35), e = [cos(place.turn), sin(place.turn)], on = (a, b, y) => [place.x + e[0] * a - e[1] * b, place.y + y, place.z + e[1] * a + e[0] * b];
            if (k === 1) { const u = bend([[0, 0.02], [0.18, 0.1], [0.5, 0.40], [1.0, 0.6]], q), r = M.headUnder(u, { life: q + 2 }), cam = W.look(on(1.15 - 0.05 * q, 1.75, 0.34), on(0.42, 0.05, 0.27 + 0.03 * q), { mm: 50 }); return void beach(g, env, { cam, t: 19.4 + s, dawn: 0.5, dogs: [{ place, w: r, worn: DUST, collar: { swing: sin(t * 5) } }], bare: [[place.x, place.z, 1.7]], tufts: [] }); }
            const gu = bend([[0, 1.75], [0.5, 2.05], [0.75, 2.4], [1.15, 2.98], [1.5, 3.72]], q) / 4.6, tug = bend([[0, 1.15], [0.14, 1.6], [0.36, 1.95], [0.5, 2.2], [0.68, 2.65], [0.9, 3.05], [1.06, 3.4], [1.5, 3.95]], q), p = tug < 2.2 ? smooth(1.2, 1.6, tug) * (1 - smooth(1.95, 2.2, tug)) : smooth(2.2, 2.65, tug) * (1 - smooth(3.05, 3.3, tug)), H0 = M.getUp(gu, { life: q + 3 }), S0 = H0.S, her = { ...H0, S: { ...S0, nk1: [S0.nk1[0] + 0.1 * p, S0.nk1[1] + 0.09 * p, S0.nk1[2] + 0.08 * p], hd: [S0.hd[0], S0.hd[1] - 0.1 * p, S0.hd[2]], x: S0.x + 2 * p } }, r = M.scruffPull(tug / 4, { life: q + 3, her }), cam = W.look(on(1.05, 2.35, 0.50), on(0.36, 0, 0.30 + 0.05 * q), { mm: 46 });
            beach(g, env, { cam, t: 20.4 + s, dawn: 0.52, dogs: [{ place, w: r, worn: DUST, collar: { swing: sin(t * 5) } }], bare: [[place.x, place.z, 1.7]] });
        }
    });

    // C35 · 3.04 s: over the top. THE SEA.
    // Lens: 30 mm behind them, low in the grass of the land side; it goes up as they do, so the sea rises behind the crest and opens. They are seen from behind, three legs and four short ones, the small body against the big one.
    // 0 two backs against the sky · 1.0 (beat) the horizon comes over the sand · 1.5 she looks down at it, once, without stopping · 2.0 (beat) far down, by the water, five in a line, running · 3.0 they start down.
    add('C35', (g, s, sh, env, t) => {
        const x0 = -0.55, zc = crest(x0), k = smooth(0, 2.4, s), cam = W.look([x0 + 1.15, O.land(x0 + 1.1, zc + 3.6) + 0.34 + 1.35 * k, zc + 3.55 - 0.5 * s], [x0 - 0.7, lerp(12.3, 8.6, k), zc - 9], { mm: 30, cy: lerp(470, 440, k) }), u = 0.25 + s / 0.98, her0 = M.walk(u, { limp: 'hr', touch: 0.12, life: s }), pup = M.pupWalk(0.1 + s / 0.6, { life: s, stride: 112 }), see = ease(1.2, 1.6, s) * (1 - ease(2.0, 2.5, s)), her = see ? M.glance(her0, 0.5 * see, 1, -0.25 * see) : her0;
        const road = (x, w) => [[x0 + x + w * 3, zc + 6.6], [x0 + x + w, zc + 4.4], [x0 + x - w * 0.6, zc + 2.4], [x0 + x, zc + 0.9], [x0 + x + w * 0.5, zc - 2.5]];   // what they have left in the sand on this side of the crest: the three paws and the furrow, the small ones close by, two of the others at a gallop
        const pl = walked({ x: x0, z: zc + 0.95, turn: SEA }, her), pp = walked({ x: x0 + 0.24, z: zc + 0.80, turn: SEA - 0.05 }, pup), line = [0, 1, 2, 3, 4].map((i) => { const v = s / 0.48 + i * 0.23, z = 3.1 + 0.5 * sin(i * 2.1); return { place: O.stand(-13 + 9.6 * s - 2.1 * i, z, 0), P: Run.pose(v, 980), coat: FIVE[i], over: 0 }; });
        beach(g, env, { cam, t: 24 + s, dawn: 0.64 + 0.03 * s, dogs: [...line, { place: pl, P: her, worn: SANDY, collar: { swing: sin(t * 7) } }, { place: { ...pp, bank: pp.bank - 0.07 }, P: pup, who: 'puppy', worn: SANDY }], bare: [[x0, zc, 1.5], [x0, zc + 2, 1.3], [x0 + 1.1, zc + 3.4, 1.0]], tufts: [{ x: x0 + 2.3, z: zc + 1.5, R: 0.5, h: 0.75, light: 0.5 }, { x: x0 - 1.9, z: zc + 1.4, R: 0.5, h: 0.6, light: 0.4 }], prints: [...O.prints(road(0, 0.12), { who: 'she', upto: zc + 6.6 - pl.z }).pieces, ...O.prints(road(0.27, -0.1), { who: 'pup', upto: zc + 6.6 - pp.z }).pieces, ...O.prints(road(-0.9, 0.3), { who: 'run', seed: 'c35a' }).pieces, ...O.prints(road(1.2, -0.35), { who: 'run', seed: 'c35b' }).pieces] });
    });

    // C36 · 3.0 s: where the dune ends and the beach is hard. SHE LIES DOWN.
    // Lens: 45 mm before them on the land side, looking along the beach the way they came; it sinks with her. She faces right, the way C37 has her. 0 she stands, swaying, one leg up; the puppy looks at her · 0.35 the forelegs fold, a paw at a time ·
    // 1.0 (beat) her elbows are down · 1.25 the hindquarters go, heavy · 1.5 (beat) she lies; a long breath leaves her, she looks round at the puppy · 1.1 – 3.0 it turns round once, twice, close against her, and lets itself drop on the last beat.
    const HERE = () => ({ ...O.rest.she() });
    const TRACK = () => [...O.prints([[-0.2, 36], [0.4, 29], [-0.6, 23], [0.6, 18.5], [0.2, 15.2], [-0.5, 13.3], [-1.1, 12.95]], { who: 'she' }).pieces, ...O.prints([[0.4, 34], [-0.4, 28], [0.3, 22], [-0.3, 18], [0.9, 15.6], [-0.2, 13.9], [-0.9, 13.4]], { who: 'pup' }).pieces];
    add('C36', (g, s, sh, env, t) => {
        const q = twos(s), place = HERE(), dn = smooth(0.3, 2.2, s), cam = W.look([place.x + 2.15, place.y + lerp(0.62, 0.40, dn), place.z + 2.35], [place.x + 0.08, place.y + lerp(0.36, 0.20, dn), place.z + 0.12], { mm: 45, cy: 500 });
        const ld = bend([[0, 0.25], [0.35, 0.5], [1.0, 1.4], [1.45, 2.2], [3.0, 3.6]], q) / 3.6, her0 = M.lieDown(ld, { mood: 'lame', life: q }), su = bend([[0, 0], [1.1, 0.06], [3.0, 0.9]], q), r = M.settle(su, { life: q + 1, her: {} }), w = { her: q > 1.45 ? M.glance(her0, 0.5 * ease(1.5, 2.2, q) * (1 - 0.9 * ease(2.5, 3, q)), -1, -0.6 * ease(1.5, 2.2, q)) : her0, pup: r.pup, at: r.at };
        beach(g, env, { cam, t: 27 + s, dawn: 0.78 + 0.027 * s, dogs: [{ place, w, worn: SANDY, collar: { swing: 0.6 * sin(t * 4) } }], prints: TRACK() });
    });

    // C37 · 3.13 s: A03, the other way round. The same two on the same pixels, the sea where the wall was. Then she watched and it slept; now its eyes are open and hers are shut.
    // Lens: the lens of A03 (1030 px, 0.55 m high) from where that shot ended; that one came nearer, this one goes away and up, and the prints come in: three paws and a furrow, and small ones beside them.
    // Far off by the water the five have stopped, and wait: they come into the picture on the right as it widens.
    // 0 – 0.5 A03 · her head, that was high, sinks: 0.7 it catches itself, 1.2, and goes on down; 2.3 it is on the sand · the puppy looks at her, looks at the sea, looks at her · the sun's edge clears the water at 1.0 (bar).
    const UPRIGHT = { y: -111.4, pel: [0.141, 0.05, -0.35], loi: [0.181, 0, 0.12], che: [0.161, 0, 0.16], hr: { x: 181, z: 36, flat: 1, twist: 0.38, lay: 0, y: 0 }, hl: { x: 170, z: 20, flat: 1, twist: 0.35, lay: 0, y: 0 }, tail: [[0.25, -0.3], [-0.05, -0.1], [-0.15, -0.1], [-0.2, 0], [-0.1, 0]] }, HEAD = { nk1: [0.16, 0, 0.1], nk2: [0.1, 0, 0], hd: [-0.08, 0, 0] };
    const ROLLED = { y: -33, pel: [0.43, 0.1, -0.4], loi: [0.23, -0.22, 0.2], che: [-0.115, -0.3, 0.25], nk1: [-1.45, -0.14, 0], nk2: [-1.7, -0.05, 0.1], hd: [-0.22, -0.1, 0.34], fr: { x: 235, z: 32, twist: 0.4 }, fl: { x: 238, z: -4, twist: 0.3 }, hr: { x: 192, z: 25, twist: 0.35, flat: 1 }, hl: { x: 188, z: 8, twist: 0.6, flat: 1 }, tail: [[-0.7, 0.6], [-0.2, 0.5], [0, 0.5], [0, 0.4], [0, 0.3]] }, NEST = { x: 40, y: 0, z: 18, turn: -0.08 };
    const breath = (t, T) => { const p = fr(t / T); return p < 0.38 ? smooth(0, 0.38, p) : 1 - smooth(0.38, 0.94, p); };
    // the two in the nest: down 0 her head as in A03 … 1 on the sand; up: how far the puppy has lifted its head to look at her
    const nest = (t, down, up, o = {}) => { const S = M.score('her', M.POST.sleep), h = clamp(down), her = M.lying(t, { head: 1 - h, calm: 0.3, flick: 0, blink: 0, breath: 0, eye: 0, pose: { ...UPRIGHT, nk1: mixA(HEAD.nk1, S.nk1, h), nk2: mixA(HEAD.nk2, S.nk2, h), hd: mixA(HEAD.hd, S.hd, h), ears: [lerp(0.7, 0.62, h), lerp(1.7, 1.3, h)] }, over: { breath: 0.9 * breath(t + 0.7, 5.2) * (o.hers ?? 1), eye: 0 } });
        const pup = M.pupNap(t, { breath: 0, calm: 0.3, flick: 0, blink: 0, pose: { ...ROLLED, nk1: mixA(ROLLED.nk1, [-0.25, 0.25, 0], up), nk2: mixA(ROLLED.nk2, [-0.15, 0.35, 0], up), hd: mixA(ROLLED.hd, [0.18, 0.25, 0.1], up), ears: [0.72, lerp(1.75, 1.2, up)], eye: 1 }, over: { breath: 1.9 * breath(t, 1.2), eye: 1 } }); return { her, pup: Object.assign(pup, o.face), at: NEST }; };
    add('C37', (g, s, sh, env, t) => {
        const RY = O.rest.she().y, u = s / sh.len, k = smooth(0.08, 1, u) * u, z0 = O.REST.z, x = 1.2 * k, z = z0 - 0.12 + 3.9 * k, y = RY + 0.50 + 1.35 * k, cam = W.look([x, y, z], [x - 0.9 * k, y - 0.16 * k, z - 1 - 2.2 * k], { f: 1030, cx: lerp(1290, 980, smooth(0, 1, u)), cy: lerp(430, 380, k) }), q = twos(s);
        const r = nest(q, glide([[0, 0], [0.45, 0.03], [0.8, 0.3], [1.15, 0.22], [2.1, 0.96], [2.4, 1], [3.2, 1]], q), ease(0.1, 0.7, q) * 0.8);
        beach(g, env, { cam, t: 30 + s, dawn: lerp(0.86, 1, u), dogs: [{ place: HERE(), w: r, worn: SANDY, collar: {} }, ...[[4.4, 2.4, -2.5], [4.85, 3.0, 2.9], [5.05, 1.8, -0.3], [5.6, 2.6, -2.8], [6.2, 3.3, 2.6]].map(([x, z, turn], i) => ({ place: O.stand(x, z, turn), P: M.stand(q + i * 3.1, { alert: 0.5, look: 0.2 * sin(i * 2 + q) }), coat: FIVE[i], over: 0 }))], prints: TRACK() });
    });

    // C38 · 3.13 s, the last chord dying. THE EAR.
    // Lens: 54 mm, a third of a metre above the sand, still. Her head on the sand, her eyes shut; the puppy's chin across her neck, its eyes on her face. Wind in the grass, light in the hairs of an ear, foam that comes and goes behind. Nothing.
    // 1.1 it blinks · 1.75 a longer look: its head sinks a finger's breadth · 2.28 (259.20, the very last of the sound) one ear of hers lifts, turns, and begins to sink · 2.70 black.
    const EAR = 259.20, DARK = 259.62;
    add('C38', (g, s, sh, env, t) => {
        if (t >= DARK) { g.fillStyle = '#000'; g.fillRect(0, 0, 1600, 900); return; }
        const q = twos(s), place = HERE(), e = t - EAR, r = M.chinOver(q + 2, { side: -1, gaze: -6 - 0.25 * ease(1.7, 2.1, q), at: { x: 92 }, life: q + 2, her: { breath: 0.12, deep: 0.5 * (1 - ease(0.8, 1.6, q)) } }), lid = 1 - 0.95 * (smooth(1.08, 1.16, q) - smooth(1.2, 1.36, q)), up = ease(0.1, 0.2, e);
        Object.assign(r.pup, { look: [0.5, -0.28], lids: (r.pup.lids ?? 0.95) * lid * (1 + 0.15 * up), brow: 0.5 + 0.5 * up });
        const E2 = r.her.earR, k2 = M.ear1(e); r.her.earR = [E2[0] - 0.55 * k2, E2[1] - 0.8 * k2, (E2[2] ?? 0) + 0.12 * k2];   // the near one, that we see
        const cam = W.look([place.x + 1.55, place.y + 0.33, place.z + 1.25], [place.x + 0.44, place.y + 0.145, place.z - 0.02], { mm: 54, cx: 780, cy: 470 });
        beach(g, env, { cam, t: 40 + s, dawn: 1, dogs: [{ place, w: r, worn: SANDY, collar: {} }], prints: [], gulls: 0, wind: 1.3, tufts: [{ x: place.x + 0.74, z: place.z + 0.74, R: 0.07, h: 0.19, light: 0.25 }] });
    }, {});
})();
