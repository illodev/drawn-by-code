// The opening, 0–24 s: dusk over the town at the river's mouth, before his music. There is
// no beat yet, so the four shots are cut on what the track does (Song.INTRO, in seconds).
//   1 · The falling star (0–6.5): out of black, the sky over the roofs; a green light streaks in
//       and goes into a cloud, which lights up from inside; it comes out under it and floats down
//       like a feather, and drops behind the houses.
//   2 · Gulls (6.5–12.5): on the cymbal's shimmer gulls wheel over the river's mouth; on each
//       of the guitar's calls one comes across, crying: three of them close to us.
//   3 · The town (12.5–18.5): on the held tone, from above the bank: the roofs under it and
//       the wires; the evening train crosses the bridge and the gulls scatter.
//   4 · The avenue lights up (18.5–24): the covered avenue at the hour of the evening shopping.
//       The bass comes in and a sign comes on; then another; then all of them, faster and
//       faster, down to the video shop's neon, letter by letter; and on the bass's rise the
//       roof's lamps, from the far mouth to over our heads.
(() => {
    const { W, H, clamp, ease, camera } = Stage, I = Song.INTRO, twos = Song.twos, P = CelPaint;
    const T0 = 0, T1 = Song.snap(I.shimmer1), T2 = Song.snap(I.tone1), T3 = Song.snap(I.bass1), T4 = Song.snap(I.shimmer2);
    const lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const GREEN = CelFilm.paint('#7de4b0'), PALE = CelFilm.paint('#d9ffe6');

    // ------------------------------------------------------------------ 1 · the falling star
    // It is not a meteor, and its way says so in four parts. It streaks in from the top right like
    // one and goes into a cloud; the cloud lights up from inside and holds it for a second; it
    // comes out under the cloud small and slow and floats down like a feather (in swings from side
    // to side: quick through the middle of each, nearly still and a little higher at its ends);
    // and it drops the last of the way behind the roofs, where its light stays.
    const IN = 1.2, HIDE = 1.95, OUT = 2.95, DROP = 5.15, ROOF = 950;
    const VIEW = Town.cam('sky').view, CLOUD = Sky.CLOUDS.find((c) => c.seed === 'drifter');
    const qa = Sky.place(VIEW, CLOUD, HIDE), qb = Sky.place(VIEW, CLOUD, OUT);
    const A = [1575, -50], B = [qa.x + 0.02 * qa.w, qa.y - 0.44 * qa.h], C = [qb.x - 0.17 * qb.w, qb.y + 0.03 * qb.h], D = [566, 778], HOME = 478;
    const fallAt = (t) => {
        if (t < HIDE) { const u = clamp((t - IN) / (HIDE - IN)), s = 1 - (1 - u) ** 2.2; return [lerp(A[0], B[0], s), lerp(A[1], B[1], s) + 22 * Math.sin(Math.PI * s)]; }
        if (t < OUT) { const w = (t - HIDE) / (OUT - HIDE), s = w * w * (2 - w); return [lerp(B[0], C[0], s), lerp(B[1], C[1], s)]; }
        if (t < DROP) {
            const v = (t - OUT) / (DROP - OUT), on = Math.sin(Math.PI * v), ph = 6.2832 * 1.5 * v;
            return [lerp(C[0], D[0], v) + 105 * on ** 0.6 * Math.sin(ph), lerp(C[1], D[1], v) - 22 * on * Math.sin(ph) ** 2];
        }
        const k = t - DROP;
        return [lerp(D[0], HOME, smooth(0, 0.6, k)), D[1] + 125 * k + 520 * k * k];
    };
    let LAND = DROP + 0.7;   // the second it goes down behind the roofs
    for (let t = DROP + 0.7; t > DROP; t -= 1 / 48) if (fallAt(t)[1] >= ROOF) LAND = t;
    const hidden = (t) => smooth(HIDE - 0.1, HIDE + 0.04, t) * (1 - smooth(OUT - 0.04, OUT + 0.22, t));   // how far it is inside the cloud
    const blink = (name, t) => P.rng(name + '/' + Math.floor(twos(t, T0) * 12 + 1e-6))() < 0.25;   // a spark twinkles: out for one drawing in four
    // All of it is drawn in the sky's own layer: the near clouds and the roofs pass in front of it.
    function light(g, t) {
        if (t < IN) return;
        // its way behind it: a short hard streak while it is fast, a long thin ribbon when it floats
        const float = smooth(OUT, OUT + 0.8, t), tail = lerp(0.3, 1.05, float), way = [], from = t > OUT ? OUT - 0.05 : IN;
        for (let j = 28; j >= 0; j--) { const tj = Math.min(t, LAND + 0.1) - (j * tail) / 28; if (tj >= from) way.push(fallAt(tj)); }
        const gone = clamp((t - LAND) / 0.7);
        for (const [keep, w, col, a] of [[1, 24, GREEN, 0.15], [0.8, 11, GREEN, 0.34], [0.45, 4.2, PALE, 0.9]]) {
            const q = way.slice(Math.floor(way.length * (1 - keep)));
            if (q.length > 2 && gone < 1) P.stroke(g, q, w * (1 - 0.35 * float) * (1 - gone), col, { t0: 0.02, t1: 1, alpha: a * (1 - gone), seed: 5 });
        }
        // the sparks it lets go: each stays near where it was shed, sinks a little and goes out
        for (let k = 0; k < 54; k++) {
            const tb = IN + 0.12 + k * 0.085, age = t - tb, r = P.rng('spark' + k), life = 0.8 + r() * 0.7;
            if (age < 0 || age > life || tb > LAND || (tb > HIDE - 0.06 && tb < OUT + 0.1) || blink('sp' + k, t)) continue;
            const [bx, by] = fallAt(tb), k2 = 1 - age / life, sz = (3 + r() * 4) * k2 + 1;
            const x = bx + (r() - 0.5) * 18 + (r() - 0.5) * 40 * age, y = by + (r() - 0.5) * 18 + 20 * age + 24 * age * age;
            P.dab(g, x, y, sz, sz, 0, k % 3 ? GREEN : PALE, { alpha: 0.25 + 0.75 * k2, seed: k });
            if (sz > 4.2) CelFilm.sparkle(g, x, y, sz * 5, t, { color: '#b4ffd6', rot: 0.78, alpha: 0.7 * k2, twinkle: 0.3, seed: k });
        }
        if (t < LAND + 0.1) {   // the light itself: a pale heart in a green glow that breathes
            const [x, y] = fallAt(t), br = 1 + 0.07 * Math.sin(t * 5.2), big = lerp(1, 0.8, float);
            P.glow(g, x, y, 190 * br * big, 190 * br * big, GREEN, 0.3, 'source-over');   // painted on, not screened: on a pale sky a screened green is white
            P.glow(g, x, y, 70 * br * big, 70 * br * big, GREEN, 0.9, 'source-over');
            P.dab(g, x, y, 14 * big, 14 * big, 0, PALE, { seed: 1 });
            CelFilm.sparkle(g, x, y, 92 * big, t, { color: '#b4ffd6', rot: 0.5 + 0.2 * Math.sin(t * 1.3), twinkle: 0.35, seed: 3 });
        }
        const dt = t - LAND;
        if (dt < 0) return;
        // it has come down behind the houses: its light swells over them, falls back and stays,
        // breathing; a thin shaft stands up from the place and goes; sparks rise like fireflies
        const x = fallAt(LAND)[0], on = smooth(0, 0.1, dt), k = ease(dt / 0.4), fall = 1 - 0.2 * smooth(0.4, 1.1, dt), br = 1 + 0.07 * Math.sin(t * 4.2);
        P.glow(g, x, ROOF - 40, 700 * k, 420 * k, GREEN, 0.3 * on * fall, 'source-over');
        P.glow(g, x, ROOF - 30, (110 + 300 * k) * br * fall, (90 + 250 * k) * br * fall, GREEN, 0.95 * on, 'source-over');
        P.glow(g, x, ROOF - 10, (60 + 130 * k) * fall, (50 + 110 * k) * fall, PALE, 0.95 * on, 'source-over');
        const shaft = on * (1 - smooth(0.15, 0.6, dt));
        if (shaft > 0) { P.glow(g, x, ROOF - 300, 40 * shaft, 430, GREEN, 0.5 * shaft, 'source-over'); P.glow(g, x, ROOF - 300, 13 * shaft, 400, PALE, 0.85 * shaft, 'source-over'); }
        for (let i = 0; i < 14; i++) {
            const r = P.rng('fly' + i), age = dt - (0.05 + r() * 0.5), life = 0.9 + r() * 0.8;
            if (age < 0 || age > life || blink('fl' + i, t)) continue;
            const k2 = 1 - age / life, sz = 5 * k2 + 1.5;
            P.dab(g, x + (r() - 0.5) * 240 + 18 * Math.sin(age * 3 + i), ROOF - 10 - (70 + r() * 90) * age, sz, sz, 0, i % 3 ? GREEN : PALE, { alpha: 0.95, seed: i });
        }
    }
    function star(g, t, env) {
        const u = (t - T0) / (T1 - T0);
        camera(g, 1 + 0.045 * u, W * 0.45, H * 0.62, 0, -12 * u, () => {
            Town.back(g, env, 'sky', t, { t0: T0, dur: T1 - T0, between: (gg) => light(gg, t) });
            // while the cloud holds it, the cloud is lit from inside: a flash as it goes in, then a
            // light that wanders through it, breathing
            const h = hidden(t);
            if (h > 0) {
                const [x, y] = fallAt(t), flash = 1 + 0.7 * Math.exp(-Math.max(0, t - HIDE) * 5), br = (1 + 0.1 * Math.sin(t * 9)) * flash;
                Sky.within(g, env, VIEW, CLOUD, t, (gg) => P.glow(gg, x, y, 300 * br, 230 * br, GREEN, h, 'source-over'), 'color');   // its colour, on the cloud's own forms
                Sky.within(g, env, VIEW, CLOUD, t, (gg) => {
                    P.glow(gg, x, y, 150 * br, 115 * br, GREEN, 0.4 * h, 'source-over');
                    P.glow(gg, x, y, 70 * br, 54 * br, PALE, 0.6 * h, 'source-over');
                });
            }
        });
        const a = 1 - ease(t / 2.0);
        if (a > 0) { g.fillStyle = `rgba(13,9,16,${a})`; g.fillRect(-10, -10, W + 20, H + 20); }
    }

    // ------------------------------------------------------------------ how a gull flies here
    // A bird's place is [to the right, up, away from us] about a point of the frame o = [x, y, the
    // height of the camera's eye line]: what is nearer is larger and higher. Its heading, its climb
    // and its bank are read off its own path (a bird banks into its turn, as steeply as it turns),
    // so a drawing never points where the bird is not going; and it is seen from as far below as
    // it stands over the eye line and no further (a bird near the horizon is seen from the side,
    // one under the eye line from above): seen from underneath in a frame that looks at the
    // horizon, it is a paper plane stuck on the sky. It soars on set wings and beats them in short
    // runs; while it beats, its body rides up on every downstroke. The drawing changes on twos,
    // the place on ones; a beat is a whole number of drawings (2.4, 3 or 4 beats a second).
    const FOCAL = 1500;
    const DEPTH = 900;
    const seen = (o, p) => { const s = DEPTH / (DEPTH + p[2]); return [o[0] + p[0] * s, o[1] - (p[1] - p[2] * 0.32) * s, s]; };
    const unseen = (o, x, y, s) => { const Z = DEPTH / s - DEPTH; return [(x - o[0]) / s, (o[1] - y) / s + Z * 0.32, Z]; };
    // the weight of the beat at t, for a bird that beats `len` seconds out of every `every`
    const run = (t, every, len, off) => { const u = (((t + off) % every) + every) % every; return smooth(0, 0.2, u) * (1 - smooth(len - 0.3, len, u)); };
    function aloft(g, o, path, t, td, size, e, x = {}) {
        const d = 0.06, p = path(t), a = path(t - d), b = path(t + d), hd = (q0, q1) => Math.atan2(q1[2] - q0[2], q1[0] - q0[0]);
        const turn = Math.atan2(Math.sin(hd(p, b) - hd(a, p)), Math.cos(hd(p, b) - hd(a, p))) / d;   // radians a second
        const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], [sx, sy, s] = seen(o, p), h0 = Math.atan2(v[2], v[0]), wings = Gull.beat(td, 0.6 * e, x.rate ?? 2.4, x.phase ?? 0);
        Gull.fly(g, sx, sy + 0.05 * e * wings.up * size * s, size * s, {
            heading: h0 - (x.face ?? 0) * Math.cos(h0),   // flying across, it is turned a little to us
            pitch: clamp(Math.atan2(v[1], Math.hypot(v[0], v[2]) || 1), -0.45, 0.6) + (x.pitch ?? 0),
            bank: clamp(turn * 0.62, -0.8, 0.8) + 0.05 * Math.sin(td * 1.7 + (x.phase ?? 0)), elev: x.elev ?? Math.atan2((o[2] ?? 660) - sy, FOCAL),
            ...wings, cry: x.cry ?? 0,
        });
    }

    // ------------------------------------------------------------------ 2 · gulls
    // The wheel: each bird on its own loose circle over the bridge, some turning the other way.
    // The wind comes in from the sea: a bird hangs and rises on the leg that goes out against it,
    // and comes back down the wind fast. q: x, y, z the circle's middle, r its radius, w its turn.
    const soar = (q) => (t) => {
        const th = q.a0 + q.w * t, lee = th - (q.turn > 0 ? 0 : Math.PI), a = q.turn * (th - 0.38 * Math.sin(lee)), R = q.r * (1 + 0.12 * Math.sin(0.31 * t + q.a0 * 2));
        return [q.x + 16 * Math.sin(0.23 * t + q.a0) + R * Math.cos(a), q.y + 20 * Math.sin(lee) + 7 * Math.sin(0.9 * t + q.a0 * 3), q.z + R * Math.sin(a)];
    };
    const WHEEL = [
        { a0: 0.3, w: 0.62, r: 300, x: 0, y: 40, z: 160, turn: 1 }, { a0: 2.3, w: 0.66, r: 240, x: -40, y: 85, z: 120, turn: 1 }, { a0: 4.2, w: 0.56, r: 340, x: 30, y: 10, z: 200, turn: 1 },
        { a0: 1.2, w: 0.72, r: 180, x: 60, y: 120, z: 90, turn: -1 }, { a0: 3.5, w: 0.68, r: 215, x: -80, y: 0, z: 260, turn: -1 }, { a0: 5.3, w: 0.54, r: 370, x: 0, y: 60, z: 300, turn: 1 },
        { a0: 5.9, w: 0.78, r: 140, x: 20, y: 150, z: 60, turn: -1 }, { a0: 0.9, w: 0.6, r: 270, x: -20, y: 100, z: 420, turn: -1 },
    ].map((q, i) => ({ ...q, i, path: soar(q) }));
    function wheel(g, t, o, from, size, list = WHEEL) {
        const td = twos(t, from);
        for (const q of list.map((b) => ({ ...b, zz: b.path(t - from)[2] })).sort((a, b) => b.zz - a.zz)) {
            aloft(g, o, q.path, t - from, td - from, size, run(td - from, 3.4 + (q.i % 4) * 0.7, 1.25, q.i * 1.37), { phase: q.i * 1.3, rate: q.i % 3 ? 2.4 : 3, face: 0.3 });
        }
    }
    // The calls: a gull for each, already in the frame when its call sounds, gliding with the bill
    // thrown open, then beating away. The first, the third and the fifth sweep past close to us;
    // the two between answer from further off. Each way is given as it is seen: [x, y, size].
    const CALLS = [0, 0.85, 1.7, 2.6, 3.35].map((d) => Song.snap(I.calls1 + d)), CO = [720, 700, 660], CSIZE = 110;
    const CALLERS = [
        { way: [[-270, 500, 62], [520, 130, 215], [1720, 340, 120]], lead: 1.0, dur: 2.5 },
        { way: [[1610, 300, 44], [760, 160, 84], [-220, 270, 52]], lead: 0.95, dur: 2.7 },
        { way: [[1730, 560, 64], [900, 170, 220], [-290, 310, 112]], lead: 1.0, dur: 2.5 },
        { way: [[-200, 340, 44], [640, 200, 80], [1630, 250, 50]], lead: 0.95, dur: 2.7 },
        { way: [[-290, 430, 70], [600, 210, 210], [1730, 520, 130]], lead: 1.0, dur: 2.5 },
    ].map((q, k) => {
        const [a, b, c] = q.way.map(([x, y, sz]) => unseen(CO, x, y, sz / CSIZE)), t0 = CALLS[k] - q.lead;
        return { ...q, k, t0, near: k % 2 === 0, path: (t) => { const u = (t - t0) / q.dur, m = 1 - u; return a.map((_, i) => m * m * a[i] + 2 * u * m * b[i] + u * u * c[i]); } };
    });
    function callers(g, t, near) {
        for (const q of CALLERS) {
            const u = (t - q.t0) / q.dur, since = t - CALLS[q.k];
            if (q.near !== near || u < 0 || u > 1) continue;
            const td = twos(t, q.t0), cry = smooth(-0.06, 0.04, since) * (1 - smooth(0.42, 0.6, since)), e = 1 - smooth(-0.35, -0.1, since) * (1 - smooth(0.55, 0.9, since));
            aloft(g, CO, q.path, t, td, CSIZE, e, { rate: near ? 2.4 : 3, phase: q.k, pitch: 0.12 * cry, cry: cry * (0.8 + 0.2 * Math.sin(td * 30)) });
        }
    }
    function gulls(g, t, env) {
        const u = (t - T1) / (T2 - T1);
        camera(g, 1 + 0.035 * u, 720, 560, 0, 0, () => {
            Town.back(g, env, 'mouth', t, { t0: T1, dur: T2 - T1 });
            wheel(g, t, [780, 300, 660], T1, 36);
            callers(g, t, false);
        });
        callers(g, t, true);
    }

    // ------------------------------------------------------------------ 3 · the town
    const SPEED = 34, START = -140;   // the train: metres a second, and where its nose is when the shot begins
    const HIGH = [{ a0: 0.6, w: 0.6, r: 150, x: 0, y: 30, z: 60, turn: 1 }, { a0: 2.7, w: 0.66, r: 120, x: 30, y: 70, z: 0, turn: 1 }, { a0: 4.4, w: 0.58, r: 175, x: -20, y: 0, z: 140, turn: -1 }].map((q, i) => ({ ...q, i, path: soar(q) }));
    // A gull leaving its perch at `go`: two drawings before, it stands up with its wings thrown
    // high; then it pushes off (from rest, gathering speed) up and out on quick beats, and eases
    // into the flock's way (up the river, to the right) on slower ones. p: [x, y] the perch.
    const READY = 2 / 12;
    function flee(g, p, i, t, go, size, near) {
        const r = P.rng('flee' + i), ang = -Math.PI * (0.18 + 0.64 * r()), reach = (near ? 2.4 : 1) * (70 + 60 * r()), drift = (near ? 170 : 46) * (0.6 + 0.8 * r()), lift = (near ? 100 : 28) * (0.7 + 0.6 * r()), grow = (near ? 0.8 : 0.5) * r();
        const at = (ta) => { const k = Math.max(0, ta), out = 1 - Math.exp(-3 * k) * (1 + 3 * k), on = 1 - Math.exp(-2.2 * k); return [p[0] + Math.cos(ang) * reach * out + drift * k * on, p[1] - 0.42 * size + Math.sin(ang) * reach * out - lift * k * on + 7 * Math.sin(k * 5 + i) * on]; };
        const tau = t - go, td = twos(t, go) - go, a = at(tau - 0.05), b = at(tau + 0.05), vx = b[0] - a[0], vy = b[1] - a[1], [x, y] = at(tau), sz = size * (1 + grow * (1 - Math.exp(-Math.max(0, tau))));
        // the beat's count: 4 a second for a second and a half, then 3; it starts at the top of the upstroke
        const beats = 0.58 + (td < 0 ? 0 : td < 1.5 ? 4 * td : 6 + 3 * (td - 1.5)), e = td < 0 ? 1.5 : 1.4 - 0.5 * smooth(0.6, 2.2, td), wings = Gull.beat(beats, 0.6 * e, 1, 0);
        Gull.fly(g, x, y + 0.05 * e * wings.up * sz * (td < 0 ? 0 : 1), sz, {
            heading: Math.atan2(-0.35 * Math.max(8, Math.hypot(vx, vy)), tau < 0 ? Math.cos(ang) : vx), pitch: tau < 0 ? 0.5 : clamp(Math.atan2(-vy, Math.abs(vx) + 30), -0.3, 0.8),
            bank: clamp(vx * 0.004, -0.3, 0.3), elev: Math.atan2(470 - y, FOCAL), ...wings,
        });
    }
    function town(g, t, env) {
        const dt = t - T2, u = dt / (T3 - T2), nose = START + SPEED * dt;
        camera(g, 1.06 - 0.06 * u, 780, 500, 0, 0, () => {
            Town.back(g, env, 'bank', t, { t0: T2, dur: T3 - T2, train: nose });
            const c = Town.cam('bank'), R = Town.RAIL;
            wheel(g, t, [1180, 250, 470], T2, 20, HIGH);
            // the gulls on the bridge: each goes up as the train's nose comes to it…
            let first = T3;
            const birds = [];
            for (let i = 0; i < 9; i++) {
                const gx = -20.5 + i * 5 + (i % 2) * 1.2, p = c.pt([gx, R.top + 0.3, R.z - R.half]), go = Song.snap(T2 + (gx - 14 - START) / SPEED);
                first = Math.min(first, go);
                birds.push({ p, i, go, size: 15, near: false, dir: i % 2 ? 1 : -1 });
            }
            // …and the ones on the poles and ridges near us, a moment after the first of those
            const seenAt = new Set();
            c.perch.filter(([x, y, s]) => s > 13 && s < 70 && x > 70 && x < 1370 && y > 380 && y < 880).sort((a, b) => b[2] - a[2]).filter(([x, y]) => { const k = Math.round(x / 6) + '/' + Math.round(y / 6); return seenAt.has(k) ? false : seenAt.add(k); })
                .filter((_, j) => j % 2 === 0).slice(0, 5).forEach(([x, y, s], j) => birds.push({ p: [x, y], i: 20 + j, go: first + 0.3 + j * 0.17, size: clamp(s * 0.8, 17, 46), near: true, dir: j % 2 ? 1 : -1 }));
            for (const b of birds.sort((a, q) => a.size - q.size)) {
                if (twos(t, b.go) < b.go - READY - 1e-6) Gull.sit(g, b.p[0], b.p[1], b.size, b.dir);
                else flee(g, b.p, b.i, t, b.go, b.size, b.near);
            }
        });
    }

    // ------------------------------------------------------------------ 4 · the avenue lights up
    // Measured on the track: the bass lands at 18.79 s and holds, drops an octave at 19.9, comes
    // back at 20.3, drops again at 20.8 and holds there, and at 22.6 it rises. So: one switch with
    // the bass (the café's sign and the lightbox at its door), alone for a while; the next ones
    // on the bass's changes and between them, a side each; from 20.8 the rest as a flood that
    // runs away from us down the avenue, quicker as the signs get smaller; then the video shop,
    // its fascia and its neon a letter every four frames; and on the rise the lamps, two arches
    // to a drawing from the far mouth back to us.
    const BASS = Song.snap(18.79), RISE = Song.snap(22.6), NEON = Song.snap(22.0), FLOOD = [Song.snap(20.83), Song.snap(21.79)];
    // the ones that take their time, by name, and when
    const FIRST = [['L2/s0', BASS], ['L2/stand', BASS + 1 / 12], ['R2/s0', Song.snap(19.42)], ['clock', Song.snap(19.92)], ['L4/s0', Song.snap(20.29)], ['R3/s0', Song.snap(20.54)], ['L5/s0', Song.snap(20.71)]];
    const DYING = 'L3/s0';   // one tube that never quite takes: it goes on buzzing
    // how far a unit is on, drawing by drawing from the one it is switched on at (a tube
    // strikes, fails and takes; a bulb warms up; neon is there at once and blinks once)
    const TUBE = [0.5, 0.12, 0.85];
    const STRIKE = { box: TUBE, round: TUBE, machine: TUBE, stand: [0.45, 0.1, 0.1, 0.7, 0.15, 0.9], neon: [1, 0.3], lantern: [0.35, 0.7], lanterns: [0.35, 0.7], bulbs: [0.6], clock: [0.6], pole: [] };
    let plan = null;
    function switches(env) {
        if (plan) return plan;
        const us = Avenue.units(env, 'down'), r = P.rng('avenue/switches'), at = new Map(), by = new Map(us.map((u) => [u.id, u]));
        for (const [id, t0] of FIRST) if (by.has(id)) at.set(id, t0);
        // the video shop is the last to come on: its fascia, then its neon letter by letter
        const video = us.filter((u) => u.last).sort((a, b) => (a.id < b.id ? -1 : 1)), shop = video[0]?.shop;
        us.filter((u) => !u.last && u.shop === shop && shop).forEach((u, k) => at.set(u.id, NEON - (2 + 2 * k) / 24));
        video.forEach((u, k) => at.set(u.id, NEON + (k * 4) / 24));
        // the flood: the near ones first, with some disorder
        const rest = us.filter((u) => !at.has(u.id)).map((u) => ({ u, k: u.z * (0.8 + 0.4 * r()) })).sort((a, b) => a.k - b.k).map((q) => q.u), n = Math.max(1, rest.length - 1);
        rest.forEach((u, k) => at.set(u.id, FLOOD[0] + Math.round((FLOOD[1] - FLOOD[0]) * (k / n) ** 0.7 * 12) / 12));
        plan = at;
        return plan;
    }
    const signOn = (env, t) => (u) => {
        const t0 = switches(env).get(u.id);
        if (t0 === undefined || t < t0 - 1e-6) return 0;
        const d = Math.floor((twos(t, t0) - t0) * 12 + 1e-6), seq = STRIKE[u.kind] ?? TUBE;
        if (d < seq.length) return seq[d];
        if (u.id === DYING) { const q = P.rng('dying/' + d)(); return q < 0.1 ? 0.2 : q < 0.2 ? 0.6 : 1; }
        return 1;
    };
    const lampAt = (bay) => RISE + (Math.floor((Avenue.NB - bay) / 2) * 2) / 24;
    const lampOn = (t) => (bay) => { const t0 = lampAt(bay); return t < t0 - 1e-6 ? 0 : twos(t, t0) - t0 < 1 / 12 - 1e-6 ? 0.5 : 1; };
    // Who is in the avenue: [a name of Mob.CAST, x (metres across), z0, speed (m/s along it;
    // negative comes towards us; 0 stands), stride (m to a cycle), its options]. Two stand at
    // the wagon of old books; the rest go home. Each one is on a ray of its own from the
    // vanishing point (dev: a script checks every pair at every quarter of a second), so
    // nobody's outline touches another's, or the set's lit stand, manhole, board or bicycle.
    // [who, x, z at the cut, metres a second (+ away from us), stride, options]. A walk's
    // cadence is its speed over its stride: near one cycle a second (two steps), each at
    // their own, and each with their own weight (bounce, sway, the arms' swing).
    const PEOPLE = [
        ['salaryman', -0.62, 48, -1.4, 1.45, { swing: 0.5, bounce: 0.9, sway: 0.028 }],
        ['schoolboy', 1.95, 38, -1.35, 1.32, { swing: 0.4, bounce: 1.15 }],
        ['student', -0.15, 14.6, 1.0, 1.06, { bounce: 1.1, sway: 0.036 }],
        ['girl', -1.1, 10.95, 0, 1, { psi: -0.45 }],
        ['boy', -1.6, 10.3, 0, 1, { psi: -1.05 }],
        ['shopper', 1.15, 9.4, 1.05, 1.2, { bounce: 0.9, sway: 0.04 }],
    ];
    // the shot's camera, as the figures want it: (x, y, z) in the set's metres → [X, Y, units to the metre]
    const camDown = (x, y, z) => { const p = Avenue.at('down', x, z, y); return [p.x, p.y, p.s]; };
    camDown.eye = Avenue.VIEWS.down.eye;
    function avenue(g, t, env) {
        const dt = t - T3, u = dt / (T4 - T3), sign = signOn(env, t), lamp = lampOn(t);
        camera(g, 1 + 0.05 * ease(u), 700, 600, 0, 0, () => {
            Avenue.back(g, env, 'down', t, { sign, lamp });
            // the lamps that are on throw a star, as lights do through this film's filter
            for (const l of Avenue.cam('down').lamps) {
                const on = lamp(l.bay);
                if (on > 0 && l.r > 6) CelFilm.sparkle(g, l.x, l.y, l.r * (2.4 + 1.2 * on), t, { color: '#fff3d6', rot: 0.4, alpha: 0.5 * on, twinkle: 0.25, seed: l.bay * 2 + (l.side > 0 ? 1 : 0) });
            }
            // each neon letter throws one as it strikes, and the sign keeps a small one at a bend
            const at = switches(env);
            for (const n of Avenue.units(env, 'down').filter((q) => q.last)) {
                const d = Math.floor((twos(t, at.get(n.id)) - at.get(n.id)) * 12 + 1e-6);
                if (t >= at.get(n.id) - 1e-6 && d < 2) CelFilm.sparkle(g, n.c[0] - n.r * 0.3, n.c[1] - n.r * 0.35, n.r * (2.6 - 0.9 * d), t, { color: '#ffd3ea', rot: 0.4, alpha: 0.8 - 0.3 * d, twinkle: 0, seed: 40 + d });
                else if (d >= 4) CelFilm.sparkle(g, n.c[0] + n.r * 0.32, n.c[1] - n.r * 0.3, n.r * 0.9, t, { color: '#ffd3ea', rot: 0.4, alpha: 0.5, twinkle: 0.6, seed: n.c[1] });
            }
            // the avenue's people, in the set's own light where each one stands; the farthest first
            const td = twos(t, T3) - T3, bayOf = (z) => clamp(Math.round((z - Avenue.ribZ(0)) / Avenue.BAY), 0, Avenue.NB);
            const lightAt = (x, z) => { const e = lamp(bayOf(z)); return (col, k) => Avenue.under(col, e, x, z, 0.9, k); };
            const after = (t0, n = 1) => (t >= t0 + n / 12 - 1e-6 ? 1 : t >= t0 - 1e-6 ? 0.5 : 0);        // a move in two drawings
            for (const [who, x, z, v, stride, o] of PEOPLE.map(([who, x, z0, v, stride, o]) => [who, x, z0 + v * td, v, stride, o]).sort((a, b) => b[2] - a[2])) {
                const q = { shade: x < -0.4 ? 1 : -1, ...o };                                   // its second tone on the side away from the nearer shop fronts
                if (v) Object.assign(q, { psi: v < 0 ? Math.PI : 0, ph: (Math.abs(v) * td) / stride + x, stride });
                if (who === 'boy') Object.assign(q, Mob.ACT.boy(after(lampAt(bayOf(z)) + 2 / 12)));      // he looks up from the books when the lamps come on over him
                if (who === 'girl') Object.assign(q, Mob.ACT.girl(after(NEON + 3 / 12)));                // she turns to the neon
                Mob.draw(g, camDown, who, x, z, lightAt(x, z), q);
            }
            // a cat on the paving, watching: its tail's tip goes; an ear turns to the first sign's
            // click and to the neon's; it looks up when the lamps come on over it
            const CAT = [-0.5, 5.8], look = after(lampAt(bayOf(CAT[1])) + 1 / 12), flick = Math.max(0, Math.sin(td * 2.6)) ** 3;
            const heard = (t0) => t >= t0 + 1 / 12 - 1e-6 && t < t0 + 4 / 12 - 1e-6, ear = heard(BASS) ? -1 : heard(NEON) ? 1 : 0;
            Mob.cat(g, camDown, CAT[0], CAT[1], lightAt(...CAT), { psi: 0.25, tail: flick, up: look, ear });
        });
    }

    const SHOTS = [[T0, T1, 'The falling star', star], [T1, T2, 'Gulls', gulls], [T2, T3, 'The town', town], [T3, T4, 'The avenue lights up', avenue]];
    Seg.open = {
        from: T0, to: T4,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            s[3](g, t, env);
        },
        post: () => ({}),
        dev: { fallAt, star: { IN, HIDE, OUT, DROP, LAND } },   // for dev/star (the spacing chart)
    };
})();
