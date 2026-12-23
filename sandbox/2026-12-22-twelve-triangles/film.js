// The film's core. Every section is a file in segments/ that registers itself here and only
// DESCRIBES its frames; this file owns what must be the same everywhere: the clock (song.js),
// what everyone is made of at each moment (score.js), the light (look.js), the counter, the
// triangles in the air and the renderer. A section cannot get them wrong because it never
// writes them.
//
//   Film.segment({
//       id: 'haul1', from: 25, to: 33,                    // bars; bar 0 is the band's entry
//       shots: [[25, 'Lift'], [27, 'Cross'], …],          // a new shot starts on each bar given
//       setup(env) { return { … } },                      // once: heavy meshes
//       draw(F, S) { … },                                 // fills F for the second F.t
//   });
//
// F, already filled in: t (second), bar and beat (fractional), i (shot number), name, u (0..1
// through the shot), sb / st (bars / seconds since the shot began), frame.
// F, to be filled by draw():
//   F.cam = { eye, at, fov, roll }      Film.cam(…) builds one from keys
//   F.ground, F.still, F.cast   lists of soups or { s: soup, M: frame }; cast throws a shadow.
//                               These soups are uploaded once: build them in setup or Film.memo
//   F.live      soup, rebuilt every frame: throws a shadow, not seen in mirrors (Tris in chrome)
//   F.people    soup, rebuilt every frame: throws a shadow and is seen in mirrors
//   F.loose     soup, rebuilt every frame: no shadow, seen in mirrors (water, sparks)
//   F.lines, F.xray     wires; xray is drawn over everything
//   F.mirrorAt  where the chrome stands · F.clip, F.inside  see early-cg.js
//   F.hole     [x, z, r, y] a round of paving gone down to y (Plaza.WELL, Score.well)
//               (F.inside, the colour of a hollow person seen from behind, is already set)
//   F.glass    a convex mirror with a true image in it (set/ball.js)
//   F.style     changes to the light of look.js, only for a reason in the script
//   F.hud       0..1, the counter · F.fade  0 black .. 1 · F.over.push((c) => …) flat captions
const Film = (() => {
    const { V, frame, mm, mp } = EarlyCG, FPS = 24;
    const SEGS = [];
    const segment = (d) => { SEGS.push(d); SEGS.sort((a, b) => a.from - b.from); };

    // ── easing and paths ───────────────────────────────────────────────────────────────────
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u;
    const E = {
        io: (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, in: (u) => clamp(u) ** 2.4, out: (u) => 1 - (1 - clamp(u)) ** 2.4,
        back: (u, k = 1.7) => { u = clamp(u) - 1; return 1 + (k + 1) * u * u * u + k * u * u; },       // overshoots a little
        spring: (u, f = 2.2, d = 5) => (u <= 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(u * f * Math.PI * 2)), // u in seconds
        bump: (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u)),
    };
    // how far through a..b x is, eased: seg(F.bar, 26, 26.5)
    const seg = (x, a, b, e = E.io) => e((x - a) / (b - a));
    // a hit that dies away: 1 on every n-th beat (offset o), gone in `len` beats
    const pulse = (beat, n = 1, o = 0, len = 0.6) => { const x = (((beat - o) % n) + n) % n; return x < len ? (1 - x / len) ** 2 : 0; };
    // a Catmull–Rom path through [[x, value], …]; values are numbers or arrays; no overshoot in x
    const path = (K, x) => {
        if (K.length === 1 || x <= K[0][0]) return K[0][1]; if (x >= K[K.length - 1][0]) return K[K.length - 1][1];
        let i = 0; while (i + 2 < K.length && x >= K[i + 1][0]) i++;
        const [t0, a] = K[i], [t1, b] = K[i + 1], dt = t1 - t0, u = (x - t0) / dt, u2 = u * u, u3 = u2 * u, arr = Array.isArray(a), g = (v, k) => (arr ? v[k] : v);
        const tan = (j, k) => (j <= 0 || j >= K.length - 1 ? 0 : (g(K[j + 1][1], k) - g(K[j - 1][1], k)) / (K[j + 1][0] - K[j - 1][0])) * dt;
        const f = (k) => (2 * u3 - 3 * u2 + 1) * g(a, k) + (u3 - 2 * u2 + u) * tan(i, k) + (3 * u2 - 2 * u3) * g(b, k) + (u3 - u2) * tan(i + 1, k);
        return arr ? a.map((_, k) => f(k)) : f(0);
    };
    // a camera from keys: Film.cam(x, { eye: [[x, [..]], …], at: …, fov: 0.8 | keys, roll })
    const cam = (x, k) => ({ eye: path(k.eye, x), at: path(k.at, x), fov: Array.isArray(k.fov) ? path(k.fov, x) : k.fov ?? 0.84, roll: Array.isArray(k.roll) ? path(k.roll, x) : k.roll ?? 0, near: k.near });
    // the arrival curve of a held camera: never dead still
    const drift = (t, k = 1) => [0.02 * k * Math.sin(t * 0.7), 0.014 * k * Math.sin(t * 0.53 + 1), 0];
    const MEMO = new Map();
    const memo = (key, fn) => { let s = MEMO.get(key); if (!s) { const r = EarlyCG.soup(); s = fn(r) ?? r; MEMO.set(key, s); } return s; };
    const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

    // ── triangles that change hands ────────────────────────────────────────────────────────
    const KEY = V.norm(EarlyCG.DEFAULTS.keyDir), PHI = 0.61803399;
    const cen = (c) => [0, 1, 2].map((k) => (c[0][k] + c[1][k] + c[2][k]) / 3);
    const colorOf = (s, i) => { const o = i * EarlyCG.ST * 3 + 6; return [s.d[o], s.d[o + 1], s.d[o + 2]]; };
    // one triangle on its way from corners A to corners B: it leaves its thing, grows enough to
    // be seen, turns over and lies down in its seat. `side`: which way the stream bows
    function fly(out, A, B, ca, cb, u, h, { lift = 0.55, side = [0, 0, 0], size = 1, scatter = 1 } = {}) {
        const e = E.io(u), a = cen(A), b = cen(B), k = Math.sin(Math.PI * clamp(u)), j = ((h * 13.7) % 1) - 0.5, j2 = ((h * 29.3) % 1) - 0.5;
        const c = V.add(V.lerp(a, b, e), [k * (side[0] + 0.4 * j * scatter), k * (side[1] + lift + 0.45 * j2 * scatter), k * (side[2] + 0.4 * j * scatter)]);
        const ang = (1 - e) * (4 + 5 * h) * Math.sin((Math.PI * Math.min(1, u * 1.2)) / 2), ax = V.norm([h - 0.5, 0.6, j]), cs = Math.cos(ang), sn = Math.sin(ang);
        const rot = (p) => { const d = V.dot(ax, p) * (1 - cs), x = V.cross(ax, p); return [0, 1, 2].map((i) => p[i] * cs + x[i] * sn + ax[i] * d); };
        const sz = (0.05 + 0.022 * h) * size, w = Math.min(1, k * 2.4), P = [0, 1, 2].map((i) => { const th = i * 2.0944 + h * 6; return V.add(c, rot(V.lerp(V.lerp(V.sub(A[i], a), V.sub(B[i], b), e), [Math.cos(th) * sz, Math.sin(th) * sz, 0], w))); });
        if (V.dot(V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])), KEY) < 0) P.reverse(); // the lit side to the lamp
        out.color(V.lerp(ca, cb, E.io(u * 1.9 - 0.9))).look({ gloss: 0.3 }).tri(P[0], P[1], P[2]);
    }
    // when each of n triangles leaves and lands between t0 and t1. The i-th to land has seat i
    const plans = new Map();
    function plan(n, t0, t1, dur = 0.6) {
        const key = [n, t0, t1, dur].join(); let p = plans.get(key); if (p) return p;
        const D = Math.min(dur, (t1 - t0) * 0.7), L = Array.from({ length: n }, (_, i) => { const h = (i * PHI) % 1, d = D * (0.72 + 0.28 * ((i * 0.754877) % 1)); const dep = t0 + (t1 - t0 - D) * clamp((i + 0.6 * (h - 0.5) * Math.min(n, 30)) / Math.max(1, n - 1)); return { dep, land: Math.min(t1 - 0.004, dep + d), h, from: i }; });
        L.sort((a, b) => a.land - b.land); L.forEach((f, i) => (f.seat = i)); plans.set(key, L); return L;
    }
    // the plan of a deal of the score: spread over its time, in bursts (`at`), or all at once
    function planOf(d) {
        if (d.hits) { // each parcel is home by its beat: it leaves 0.4 s before
            const key = 'hits' + d.id; let p = plans.get(key); if (p) return p; const L = [];
            for (const [t, k] of d.hits) for (let i = 0; i < k; i++) { const w = hash(L.length, 7), land = t - 0.014 - 0.2 * (1 - w); L.push({ dep: land - 0.19, land, h: w, from: L.length }); }
            if (L.length !== d.n) throw new Error(`Score: the hits of ${d.id} add up to ${L.length}, not ${d.n}`);
            L.sort((a, b) => a.land - b.land); L.forEach((f, i) => (f.seat = i)); plans.set(key, L); return L;
        }
        if (!d.at) return plan(d.n, d.t0, d.t1, d.dur);
        const key = 'at' + d.id; let p = plans.get(key); if (p) return p;
        const L = Array.from({ length: d.n }, (_, i) => { const h = (i * PHI) % 1, j = Math.min(d.at.length - 1, Math.floor((i / d.n) * d.at.length)), dep = d.at[j] + 0.1 * h; return { dep, land: Math.min(d.t1 - 0.004, dep + 0.3 + 0.12 * h), h, from: i }; });
        L.sort((a, b) => a.land - b.land); L.forEach((f, i) => (f.seat = i)); plans.set(key, L); return L;
    }
    // the triangles of one of her pieces by height, so that a deal can sweep her
    const sorts = new Map();
    function sorted(p, q, order, up) {
        const key = p + q + order + up; let L = sorts.get(key); if (L) return L;
        const s = Tris.part(p, Tris.stand(), q, { chrome: 1 }); L = Array.from({ length: s.n }, (_, i) => i);
        if (order) { const y = L.map((i) => s.centre(i)[1]), k = (order === 'down') === up ? -1 : 1; L.sort((a, b) => k * (y[a] - y[b]) || a - b); }
        sorts.set(key, L); return L;
    }
    // a parcel of n triangles from one place to another. A, B: soups, or (i) → { c: corners,
    // col }. Draws those still waiting, in the air and landed; `keepA: false` when the giver
    // draws its own. Returns how many have landed and left
    const place = (S, i, n) => (typeof S === 'function' ? S(i) : (() => { const k = Math.min(S.n - 1, Math.floor(((i + 0.5) / n) * S.n)); return { c: S.corners(k), col: colorOf(S, k) }; })());
    function parcel(out, t, { A, B, n, t0, t1, dur, keepA = true, keepB = true, rest = {}, ...o }) {
        let landed = 0, left = 0;
        const put = (p) => out.color(p.col).look(rest).tri(p.c[0], p.c[1], p.c[2]);
        for (const f of plan(n, t0, t1, dur)) {
            if (t >= f.land) { landed++; left++; if (keepB) put(place(B, f.seat, n)); } else if (t >= f.dep) { left++; const a = place(A, f.from, n), b = place(B, f.seat, n); fly(out, a.c, b.c, a.col, b.col, (t - f.dep) / (f.land - f.dep), f.h, o); } else if (keepA) put(place(A, f.from, n));
        }
        return { landed, left, air: left - landed };
    }

    // ── Tris as the score says she is ──────────────────────────────────────────────────────
    // Draws her in pose P with the pieces she owns at F.t, and every deal under way: the
    // triangles that arrive (or leave) and the piece half built. ends[id] or ends[who]: where
    // a deal's triangles come from or go to, a soup or (i) → { c, col }; without it they come
    // from `off`. The counter reads what was really drawn.
    function tris(F, P, { ends = {}, off = [0, 3.2, 4], chrome, stream = {}, only = null, out = F.live } = {}) {
        const r = Tris.rig(P), st = Score.her(F.t), Q = { ...st.Q }, ch = chrome ?? st.chrome, L = { chrome: ch, r }; let n = 0;
        const add = (fn) => { const a = out.n; fn(); n += out.n - a; };
        for (const p of Tris.PARTS) {
            if ((p === 'guitar' && P.guitar === 'none') || (only && !only(p))) continue;
            const d = st.deals.find((x) => x.part === p);
            if (!d) { add(() => Tris.part(p, P, Q[p], L, out)); continue; }
            // a deal: between level lo and hi; need = the triangles that change hands
            const up = d.b > d.a, lo = Tris.part(p, P, Math.min(d.a, d.b), L), hi = Tris.part(p, P, Math.max(d.a, d.b), L), need = hi.n - lo.n, end = ends[d.id] ?? ends[d.who] ?? F.ends?.[d.id];
            const far = (i) => { const h = hash(i, 3), g = hash(i, 5), c = [off[0] + (h - 0.5) * 1.4, off[1] + (g - 0.5), off[2]]; return { c: [c, V.add(c, [0.05, 0, 0]), V.add(c, [0, 0.05, 0])], col: EarlyCG.rgb(d.col ?? '#f4e6c8') }; };
            const oh = sorted(p, Math.max(d.a, d.b), d.order, up), ol = sorted(p, Math.min(d.a, d.b), d.order, up), seat = (s) => oh[Math.min(hi.n - 1, s + Math.floor((lo.n * s) / need))], hers = (s) => ({ c: hi.corners(seat(s)), col: colorOf(hi, seat(s)) }), M = planOf(d);
            let have = 0;
            for (const f of M) {
                const s = up ? f.seat : need - 1 - f.from, here = up ? F.t >= f.land : F.t < f.dep, air = up ? F.t >= f.dep && F.t < f.land : F.t >= f.dep && F.t < f.land;
                if (here) have++;
                if (air && !d.quiet) { const far1 = end ? place(end, up ? f.from : f.seat, need) : far(f.from), me = hers(s), a = up ? far1 : me, b = up ? me : far1; fly(F.air, a.c, b.c, a.col, b.col, (F.t - f.dep) / (f.land - f.dep), f.h, stream); }
            }
            const old = Math.floor((lo.n * have) / need);
            add(() => { for (let i = 0; i < have + old; i++) out.take(hi, oh[i]); for (let i = old; i < lo.n; i++) out.take(lo, ol[i]); });
            Q[p] = Math.max(have > 0 || !up ? 1 : 0, Math.min(d.a, d.b)); if (have === 0 && Math.min(d.a, d.b) === 0) Q[p] = 0;
        }
        if (!Q.eyes) Tris.paint(out, P, r, (Tris.B.d / 2) * (Q.body ? 1.12 : 1) + 0.004 + (Q.body ? 0.012 : 0));
        Tris.light(F.lines, P, r, Q, F.t);
        if (Score.chip(F.t) === 'her') n++; // the chip counts as hers; cast/chip.js draws it
        if (!only && P.guitar !== 'none') F.her = n;
        return { r, n, Q };
    }

    // ── anybody else, as the score says they are ───────────────────────────────────────────
    // Draws a person with the pieces they own at F.t. While one of their pieces is being paid
    // to Tris (or given back by her) it goes, or comes, triangle by triangle, and F.ends knows
    // where from: call Film.folk for the giver BEFORE Film.tris in the same frame.
    function folk(F, name, P, { only = null, Q = null, out = F.people } = {}) {
        P.eye ??= F.cam?.eye; // people sold to a front are not there from behind: F.cam first
        const r = Folk.rig(P), q = { ...Score.folk(name, F.t), ...Q }; let n = 0;
        const on = Score.her(F.t).deals.filter((d) => d.who === name && d.from);
        for (const p of Folk.PIECES) {
            if (only && !only(p)) continue;
            const a = out.n, d = on.find((x) => x.from === p);
            if (!d) Folk.part(p, P, q, r, out);
            else {
                const paying = d.b > d.a, hi = Folk.piece(p, P, d.hi, r), lo = Folk.piece(p, P, d.lo, r), M = planOf(d); let gone = 0;
                for (const f of M) if (F.t >= (paying ? f.dep : f.land)) gone++;
                const u = paying ? gone / d.n : 1 - gone / d.n, cut = Math.floor(hi.n * u), old = Math.floor(lo.n * u);
                for (let i = cut; i < hi.n; i++) out.take(hi, i); for (let i = 0; i < old; i++) out.take(lo, i);
                (F.ends ??= {})[d.id] = hi;
            }
            n += out.n - a;
        }
        if (q.face < 1 && !(only && !only('face'))) { const a = out.n; Folk.paint(out, P, r); if (q.front) out.single(a); if (q.flat > 0) Folk.press(out, a, out.n, P, q.flat * 0.98).single(a, out.n); }
        return { r, n, Q: q };
    }

    // ── a frame ────────────────────────────────────────────────────────────────────────────
    const T0 = (b) => Math.max(0, Song.bar(b));
    function find(t) { let s = SEGS[0]; for (const d of SEGS) if (t >= T0(d.from) - 1e-4) s = d; return s; }
    function blank(t) {
        const s = find(t); if (!s) throw new Error('Film: no sections loaded');
        const beat = Song.at(t), bar = beat / 4; let i = 0; while (i + 1 < s.shots.length && t >= T0(s.shots[i + 1][0]) - 1e-4) i++;
        const a = s.shots[i][0], b = s.shots[i + 1]?.[0] ?? s.to, ta = T0(a), tb = Math.min(Song.length, T0(b)), nil = () => EarlyCG.soup();
        return { t, beat, bar, frame: Math.round(t * FPS), id: s.id, i, name: s.shots[i][1], u: clamp((t - ta) / (tb - ta)), sb: Math.max(0, bar - a), st: t - ta, cam: null, ground: [], still: [], cast: [], live: nil(), people: nil(), loose: nil(), air: nil(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), mirrorAt: null, style: {}, hud: 1, fade: 1, over: [], inside: '#4a3560', her: null };
    }
    const SETUP = new Map();
    // describes second t without painting it (tools/check-film.mjs runs this on every frame)
    function describe(t, env) {
        const F = blank(t), s = SEGS.find((d) => d.id === F.id);
        if (!SETUP.has(s.id)) SETUP.set(s.id, s.setup?.(env) ?? {});
        s.draw(F, SETUP.get(s.id));
        if (!F.cam) throw new Error(`Film: ${s.id} set no camera at ${t.toFixed(3)} s`);
        return F;
    }
    function hud(F, c, k) {
        const n = String(F.her ?? Score.count(F.t)), x = 96;
        c.save(); c.globalAlpha = F.hud;
        // a thin dark edge under the shadow's side and all round: it has to read over confetti too
        const D = '#17303b', E8 = [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [5, 5]];
        for (const [dx, dy] of E8) { EarlyCG.caption(c, 'TRIANGLES', x + dx * 0.8, 902 + dy * 0.8, 31, D); EarlyCG.caption(c, n, x + dx, 992 + dy, 66, D); }
        EarlyCG.caption(c, 'TRIANGLES', x, 902, 31, '#fdf6e4'); EarlyCG.caption(c, n, x, 992, 66, '#ffc23d');
        c.restore();
    }
    let R = null, over = null;
    function draw(g, t, env) {
        if (!R) { R = EarlyCG.renderer(env); over = document.createElement('canvas'); [over.width, over.height] = env.px; }
        const F = describe(t, env), c = over.getContext('2d'), k = over.width / 1440;
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, over.width, over.height); c.scale(k, k);
        if (F.hud > 0) hud(F, c, k);
        for (const fn of F.over) { c.save(); fn(c); c.restore(); }
        // what flies is paper: it has two sides, the far one a shade darker (one-sided it would show
        // the purple of the insides, and against the sun a whole flight would turn purple)
        const loose = F.loose, W = EarlyCG.ST, n0 = loose.n; loose.all(F.air);
        for (let i = 0; i < F.air.n; i++) {
            const o = i * W * 3, a = F.air.d; if (a[o + 11] >= 2) continue; const c = F.air.corners(i), k = colorOf(F.air, i);
            loose.color(k.map((v) => v * 0.88)).look({ gloss: Math.max(0, a[o + 9]), single: 1 }).tri(c[0], c[2], c[1]); loose.single(loose.n - 1);
        }
        loose.single(n0, n0 + F.air.n);
        R.frame(g, { cam: F.cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, mirrorAt: F.mirrorAt, clip: F.clip, inside: F.inside, hole: F.hole, glass: F.glass, shadowY: F.shadowY, over, fade: F.fade, seed: F.frame, style: { ...Look.at(F.bar), ...F.style } });
    }
    return { segment, SEGS, E, clamp, mix, seg, pulse, path, cam, drift, memo, hash, fly, plan, planOf, sorted, parcel, place, colorOf, cen, tris, folk, blank, describe, draw, find, T0, FPS };
})();
