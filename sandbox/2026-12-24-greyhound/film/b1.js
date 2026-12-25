// Section b1 · the race, in the art-deco airbrush: B01 B02 B03 B05 B06 B09 B10 B16 B25 B28 B34 B35 B41 B42.
// Speed is made of: a drawing every eighth of a beat, plates of the stadium painted in phases
// with their own smear, and lines of sand, light and rail drawn anew in every frame.
(() => {
    const VER = 1, D = Deco, { clamp, smooth, lerp, poly, mix, rgba, noise } = D, TAU = Math.PI * 2, FULL = [-48, -48, 1696, 996];
    const RED = '#c8161d', IVORY = '#f8ecd2', NIGHT = '#0a1430', JK = { 1: '#c8161d', 2: '#2c69b4', 3: '#efe6d2', 4: '#1f7a50' };
    const kept = new Map(), once = (key, fn) => { if (!kept.has(key)) kept.set(key, fn()); return kept.get(key); };
    // a painted sheet of this section, kept on disk; the code that paints it is its key
    const plate = (name, env, make, box = FULL, extra = '') => once('plate-' + name, () => Store.plate('b1', name, env, box, () => { const s = Cast.air.sheet(box); const r = make(Cast.air, s, box); return r instanceof HTMLCanvasElement ? r : s.c; }, make.toString() + extra + VER));
    const show = (g, p, dx = 0, dy = 0) => g.drawImage(p.c, p.x + dx, p.y + dy, p.w, p.h);
    const lit = (g, fn, mode = 'screen', a = 1) => { g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= a; fn(); g.restore(); };
    const fract = (x) => x - Math.floor(x), ease = (a, b, x) => smooth(a, b, x), out = (a, b, x) => 1 - (1 - clamp((x - a) / (b - a))) ** 3, inn = (a, b, x) => clamp((x - a) / (b - a)) ** 3;
    const beatOf = (sh) => (sh.t - sh.a) * 154 / 60;   // beats since the cut
    const hit = (b, at = 0, d = 5) => (b < at ? 0 : Math.exp(-(b - at) * d)); // 1 on that beat, then dies
    const pulse = (b, d = 5) => Math.exp(-fract(b + 1e-6) * d);
    const paper = (g, env) => { const c = once('paper', () => Store.get(`b1-paper-${Math.round(env.k * 1000)}`, () => D.paper(Cast.air))); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setTransform(env.k, 0, 0, env.k, 0, 0); g.drawImage(c, 0, 0, 1600, 900); g.restore(); };
    const flash = (g, a, c = '#fff8e4') => { if (a <= 0.004) return; g.save(); g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(-400, -400, 2400, 1700); g.restore(); };
    const poly2 = (g, pts, c, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); poly(pts)(g); g.fill(); g.restore(); };
    // average of several paintings of one thing: what a shutter does
    const smear = (A, box, n, fn) => { const o = A.sheet(box); o.g.globalCompositeOperation = 'lighter'; o.g.globalAlpha = 1 / n; for (let i = 0; i < n; i++) { const s = A.sheet(box); fn(s, i / n); A.show(o.g, s); } return o.c; };

    // ---- sand in the air ---------------------------------------------------------------------
    // One throw of sand: every grain has its angle, speed and size; u = seconds since the foot pushed.
    const throwOf = (seed, n, o) => once(`throw-${seed}-${n}-${o.a0}-${o.a1}-${o.v}`, () => { const R = Motion.rng('b1-throw-' + seed), G = []; for (let i = 0; i < n; i++) { const fan = (R() * 5) | 0, big = R(); G.push({ a: lerp(o.a0, o.a1, clamp((fan + 0.5) / 5 + (R() + R() - 1) * 0.12)), v: o.v * (0.35 + 0.75 * R() ** 0.7), t: R() * 0.1, r: 0.45 + 0.95 * R() ** 2 + (big > 0.95 ? 1.2 + 2.6 * R() : 0), life: 0.35 + 0.65 * R(), tone: R(), h: R() * 6 }); } return G; });
    const TONES = ['#7d5530', '#b98a57', '#d8b078', '#f3dcab', '#fff6de'];
    function burst(g, seed, x, y, u, o = {}) {
        if (u < 0 || u > 1.1) return; const O = { n: 240, dense: 2, a0: 1.7, a1: 3.05, v: 760, g: 1500, size: 1, drift: 0, ...o }, G = throwOf(seed, O.n * O.dense, O);
        for (const p of G) {
            const q = u - p.t; if (q <= 0 || q > p.life) continue; const f = q / p.life, px = x + Math.cos(p.a) * p.v * q - O.drift * q, py = y - Math.sin(p.a) * p.v * q + O.g * q * q / 2, r = p.r * O.size; if (py > y + 60) continue;
            const vx = Math.cos(p.a) * p.v - O.drift, vy = -Math.sin(p.a) * p.v + O.g * q, l = Math.hypot(vx, vy) || 1, st = Math.min(r * 7, l * 0.014);
            g.globalAlpha = (1 - f ** 3) * 0.95; g.strokeStyle = TONES[(p.tone * 5) | 0]; g.lineWidth = r * 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px - vx / l * st, py - vy / l * st); g.stroke();
        }
        g.globalAlpha = 1;
    }
    // Soft masses of dust, painted once in droplets: three shapes.
    const puffs = (env) => [0, 1, 2].map((i) => plate('puff' + i, env, (A, s) => { const R = Motion.rng('puff' + i); for (let pass = 0; pass < 3; pass++) A.spray(s, (q) => { for (let j = 0; j < 9; j++) { const a = R() * TAU, d = 70 * R(), r = 50 + 60 * R(); A.pool(200 + Math.cos(a) * d * 1.3, 150 + Math.sin(a) * d * 0.7 - pass * 12, r * (1 - pass * 0.2), { a0: [0.75, 0.6, 0.42][pass], p: 0.9 })(q); } }, { color: ['#8d6238', '#d0a56c', '#fbe9c2'][pass], grain: 0.85, alpha: [0.8, 0.9, 0.9][pass] }); }, [0, 0, 400, 300], i));
    function puff(g, env, i, x, y, w, a, rot = 0) { const p = puffs(env)[i % 3]; if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); g.translate(x, y); g.rotate(rot); g.drawImage(p.c, -w / 2, -w * 0.375, w, w * 0.75); g.restore(); }

    // ---- the stadium of the approved frame, running --------------------------------------------
    const V0 = D.plan(), DISC = { x: 984, y: 376, r: 328 };
    // the same plan with whatever stands along the run pushed back by f radians: rows of hats, columns, suns start at these columns
    const pushed = (f, xs) => ({ ...V0, col: (r, x) => V0.col(r, x) - (xs.includes(x) ? f : 0) });
    const skyPlate = (env) => plate('sky', env, (A, s) => D.sky(A, s, { disc: DISC }));
    const beamPlate = (env) => plate('beam', env, (A, s) => A.show(s.g, D.beam(A, {})), [0, -15, 1750, 205]);
    const towersPlate = (env) => plate('towers', env, (A, s) => { D.tower(A, s, { x: 118, y: 74, k: 0.8, seed: 1 }); D.tower(A, s, { x: 292, y: 72, k: 0.6, seed: 2 }); D.tower(A, s, { x: 1552, y: 96, k: 0.95, seed: 3, aim: -0.5 }); });
    const discPlate = (env) => plate('disc', env, (A, s) => D.moon(A, s, DISC), [640, 40, 690, 690]);
    const POOLS = { pools: [[960, 770, 700, 210, 1.08, -0.1], [420, 840, 600, 130, 0.35, -0.1], [1500, 570, 640, 110, 0.6, 0]], glow: [1080, 520, 420, 60, 0.3] };
    const trackPlate = (env, i) => plate('track' + i, env, (A, s) => { const V = { ...V0, ground: (x, y, o) => { V0.ground(x, y, o); o[1] = o[1] * 0.3 + i * 0.045; return o; } }; D.track(A, V, s, POOLS); }, FULL, i);
    const standPlate = (env, i) => plate('stand' + i, env, (A, s, box) => smear(A, box, 3, (q, u) => D.stand(A, pushed(0.023 * (i + u * 0.7), [-120, 40]), q, { x1: 724 })), [-48, -48, 900, 760], i);
    const terracePlate = (env, i) => plate('terrace' + i, env, (A, s, box) => smear(A, box, 3, (q, u) => D.terrace(A, pushed(0.0101 * (i + u * 0.8), [-120, 640]), q)), [-48, 330, 1696, 460], i);
    const railPlate = (env) => plate('rail', env, (A, s) => D.rail(A, V0, s, { gap: 9, post: 5 }), [-48, 440, 1696, 508]);
    const armPlate = (env) => once('arm', () => Store.get(`b1-arm-${D ? Math.round(env.k * 1000) : 0}`, () => D.metal(Cast.air, D.ARM, env.k * 1.6, { red: 0.15, upright: 1 }).c));
    const harePlate = (env, k = 2.14) => once('hare' + k, () => Store.get(`b1-hare-${Math.round(env.k * 1000)}-${k}`, () => D.hare(Cast.air, k * env.k, { rot: -0.17, red: 0 }).c));
    const blit = (g, c, box) => g.drawImage(c, box[0], box[1], box[2], box[3]);
    // the saddles of the rail, going by
    function posts(g, f, r = 19.95, gap = 0.0285) {
        for (let a = 0.1 + gap - ((f % gap) + gap) % gap; a < 2; a += gap) {
            const p = V0.on(r, a, 0.175), q = V0.on(r, a, 0.27), w = p[2] * 0.03; if (p[0] < -60 || p[2] < 40 || p[0] > 1700) continue;
            const G = g.createLinearGradient(p[0] - w, 0, p[0] + w * 1.4, 0); G.addColorStop(0, '#070b18'); G.addColorStop(0.45, '#b9c6cc'); G.addColorStop(0.6, '#fffaf0'); G.addColorStop(0.72, '#5b4a44'); G.addColorStop(1, '#0a0c1a');
            g.fillStyle = G; g.beginPath(); g.moveTo(p[0] - w * 1.5, p[1] + 1); g.quadraticCurveTo(p[0] - w * 0.7, (p[1] + q[1]) / 2, q[0] - w * 0.8, q[1]); g.lineTo(q[0] + w * 0.8, q[1]); g.quadraticCurveTo(p[0] + w * 0.7, (p[1] + q[1]) / 2, p[0] + w * 1.5, p[1] + 1); g.fill();
        }
    }
    // lines of light and shade lying along the lanes, streaming back
    const LINES = once('lines', () => { const R = Motion.rng('b1-lines'); return Array.from({ length: 120 }, (_, i) => ({ q: 0.25 + 9 * R() ** 1.7, u: R(), l: 0.05 + 0.13 * R(), w: 0.004 + 0.016 * R() ** 2, c: R() < 0.55 ? '#fff0c8' : '#3a2220', a: 0.18 + 0.4 * R() })); });
    function lanes(g, V, f, a = 1) {
        const A0 = 0.25, A1 = 1.75, S = A1 - A0;
        for (const p of LINES) {
            const at = A0 + S * fract(p.u - f / S), n = 7, up = [], dn = []; let on = false;
            for (let i = 0; i <= n; i++) { const e = V.lane(p.q, at + p.l * i / n), h = p.w * e[2] * Math.sin(Math.PI * Math.min(0.97, i / n + 0.02)) * 0.5; if (e[2] <= 0) { on = false; break; } if (e[0] > -80 && e[0] < 1680 && e[1] < 980) on = true; up.push([e[0], e[1] - h]); dn.push([e[0], e[1] + h]); }
            if (on) poly2(g, [...up, ...dn.reverse()], p.c, a * p.a);
        }
    }
    // clods of sand with their shadow, passing
    const CLODS = once('clods', () => { const R = Motion.rng('b1-clods'); return Array.from({ length: 90 }, () => ({ q: 0.2 + 8 * R() ** 1.3, u: R(), r: 0.006 + 0.016 * R() ** 4 })); });
    function clods(g, V, f) { const S = 1.5; for (const p of CLODS) { const e = V.lane(p.q, 0.25 + S * fract(p.u - f / S)), r = p.r * e[2]; if (e[2] < 20 || e[0] < -40 || e[0] > 1640 || r < 0.6) continue; g.fillStyle = 'rgba(30,16,26,.5)'; g.beginPath(); g.ellipse(e[0] - r * 1.4, e[1] + r * 0.5, r * 3, r * 0.6, -0.12, 0, 7); g.fill(); g.fillStyle = '#7b5230'; g.beginPath(); g.ellipse(e[0], e[1], r * 1.7, r * 0.9, -0.1, 0, 7); g.fill(); g.fillStyle = '#f6dfae'; g.beginPath(); g.ellipse(e[0] + r * 0.4, e[1] - r * 0.35, r, r * 0.45, -0.1, 0, 7); g.fill(); } }
    const PRINTS = [[3.2, 0.459], [3.36, 0.473], [3.19, 0.49], [3.34, 0.506], [3.3, 0.585], [3.43, 0.601], [3.28, 0.62], [3.41, 0.638], [3.24, 0.72], [3.38, 0.735], [3.22, 0.752], [3.36, 0.77]];
    function prints(g, f) { const P = 0.42, l = PRINTS.map(([q, a], i) => [q, 0.36 + fract((a - 0.36 - f) / P) * P, [0.12, -0.06, 0.1, 0][i % 4], 0.08]).filter(([q, a]) => { const e = V0.lane(q, a); return e[0] < 1650 && e[0] > -40 && e[1] < 960; }); D.litter(Cast.air, V0, { g }, { n: 0, prints: l }); }

    // ---- the rivals as echoes: the poster's device, each at its own moment of the stride -----------
    function echo(env, pose, level, number, k, rot) {
        const name = Galga.D[pose] ? pose : 'flight', key = `echo-${name}-${level}-${k}`;
        return once(key, () => {
            const d = D.streamline(name, {}, 0), at = Cast.dog('deco', pose, { k: 0.4 }).at;
            const c = Store.get(`b1-${key}-${Store.hash(JSON.stringify([d.parts, d.box, d.jacket, d.face?.o, env.k, rot, VER]))}`, () => {
                const A = Cast.air, e = D.echo(A, d, k * env.k, { level, number, rot }), q = D.cv(e.b.w, e.b.h), h = D.ctx(q);
                // the dark air it carries behind it, so that its edge comes forward
                h.save(); h.setTransform(e.b.s, 0, 0, e.b.s, 0, 0); D.behind({ ...A }, { g: h }, e, (g2, b, m) => { g2.drawImage(m, 0, 0, b.w / b.s, b.h / b.s); }, { color: '#0c1a3e', r: 13 / k, alpha: 0.9, body: 132 }); h.restore();
                h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(e.c, 0, 0); return q;
            });
            return { c, d, at, box: d.box };
        });
    }
    // her, in the race
    const her = (t, k, o = {}) => Cast.dog('deco', o.pose ?? Cast.gallop(t, o.lag ?? 0, o.per ?? 1), { number: 1, muzzle: 1, k, ...o.o });
    const rival = (n, t, k, o = {}) => Cast.dog('deco', o.pose ?? Cast.gallop(t, o.lag ?? 0, o.per ?? 1), { number: n, muzzle: 1, k, coat: { 2: 'black', 3: 'brindle', 4: 'blue' }[n], ...o.o });

    // a dog of the side view laid down by the tip of her muzzle
    const noseOf = (S) => S.d.face.P([[109, 28]])[0], byNose = (g, S, x, y, k, o) => { const n = noseOf(S); Cast.put(g, S, x - (n[0] - S.at[0]) * k, y - (n[1] - S.at[1]) * k, k, o); };

    // ---- B02 · the approved frame, alive -------------------------------------------------------------
    // back → front: sky · beams · pylons · disc · sand (phases) · lanes, prints, clods · terrace (phases) · stand (phases) ·
    // saddles · rail · her shadow · rivals 4, 3, 2 · flashes · hare's arm · slip lines · hare · thrown sand · she · glints · paper
    function beams(g, env, t, dx = 0) {
        const lamp = (i) => 0.96 + 0.04 * Math.sin(t * 11 + i * 1.7), P = beamPlate(env);
        const one = (x, y, a, f, al) => lit(g, () => { g.translate(x + dx, y); g.rotate(a); g.scale(1, f); show(g, P); }, 'screen', al);
        for (let i = 0; i < 4; i++) one(118, 56, -0.62 + i * 0.21 + 0.05 * Math.sin(t * 1.9 + i), 1, [0.55, 0.75, 0.6, 0.85][i] * lamp(i));
        for (let i = 0; i < 3; i++) one(292, 58, -0.78 + i * 0.26 + 0.05 * Math.sin(t * 1.6 + i * 2), 1, [0.5, 0.65, 0.5][i]);
        for (let i = 0; i < 5; i++) one(1552, 76, Math.PI + 0.62 - i * 0.2 + 0.05 * Math.sin(t * 1.7 + i * 1.6), -1, [0.5, 0.7, 0.9, 0.75, 0.55][i]);
    }
    const FLASH = [[74, 408], [214, 424], [366, 440], [120, 446], [1300, 452], [1168, 455], [1405, 448], [520, 430], [30, 380]];
    function crowdFlash(g, b, list = FLASH, size = 46) { list.forEach(([x, y], i) => { const u = fract(b * 0.5 + i * 0.37), a = Math.exp(-u * 9); if (a > 0.03) D.glint(g, x, y, size * (0.7 + 0.5 * a) * (0.7 + 0.3 * (i % 3)), a, 0.3); }); }
    const FOOT = V0.on(19.95, V0.col(19.95, 1462), 0.3);
    function hareOnArm(g, env, t, dx = 0, dy = 0) {
        const tr = Math.sin(t * 61) * 1.6 + Math.sin(t * 37) * 1.2, rock = 0.012 * Math.sin(t * 43);
        g.save(); g.translate(FOOT[0] + dx, FOOT[1] + dy + tr * 0.3); g.transform(1, 0, -0.004 * tr, 1, 0, 0); blit(g, armPlate(env), D.ARM.box); g.restore();
        D.slip(g, 1452 + dx, 218 + dy + tr, -0.17, [[-142, -8, 170, 2.6, 0.75], [-136, 8, 260, 3.4, 0.6], [-128, 27, 130, 2.2, 0.7], [-118, 46, 210, 2.8, 0.5]], t * 3);
        g.save(); g.translate(1452 + dx, 218 + dy + tr); g.rotate(-0.17 + rock); g.scale(1.07, 1.07); g.translate(-122, -50); blit(g, harePlate(env), D.HARE.box); g.restore();
        D.glint(g, 1421 + dx, 194 + dy + tr, 46 * (0.6 + 0.4 * Math.sin(t * 23)), 1, 0.12);
    }
    function stadium(g, env, t, f, o = {}) {
        const i12 = Math.floor(t * 12 + 1e-6), i24 = Math.floor(t * 24 + 1e-6), px = o.px ?? 0;   // px: drift of what is far
        show(g, skyPlate(env)); beams(g, env, t, px * 0.4); show(g, towersPlate(env), px * 0.4); show(g, discPlate(env), px * 0.25);
        show(g, trackPlate(env, i12 % 3)); lanes(g, V0, f); prints(g, f); clods(g, V0, f);
        show(g, terracePlate(env, i24 % 4)); g.save(); if (o.end) { g.beginPath(); g.rect(-100, -100, o.end + 100, 1100); g.clip(); } show(g, standPlate(env, i12 % 4)); g.restore();
        posts(g, f); show(g, railPlate(env));
    }
    Film.add('B02', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), u = sh.u, K = 2.95, rot = -0.14, f = s * 1.15;
        // she gains on the hare all through the shot, and takes a leap forward on the third beat
        const go = lerp(-70, 30, u) + 46 * ease(1.9, 2.5, b), X = 700 + go, Y = 812, S = her(t, K);
        g.save(); Motion.cam(g, env, 800 + 10 * u, 450 - 4 * u, 1 + 0.035 * u + 0.012 * pulse(b, 7), 0);
        stadium(g, env, t, f, { px: -30 * u, end: X - 82 });
        Cast.shadow(g, S, X - 10, Y + 36, K, { lean: 0.5, lay: -0.16, alpha: 0.72, color: '#170b18' });
        [[3, 4, -572, -288, 0.8, 0.62], [2, 3, -432, -206, 0.87, 0.37], [1, 2, -246, -118, 0.94, 0.8]].forEach(([lv, n, dx, dy, q, lag], i) => {
            const e = echo(env, Cast.gallop(t, lag), lv, n, K * q, rot); Cast.put(g, e, X + dx * (1 + 0.1 * u) + 14 * Math.sin(b * 1.6 + i * 2), Y + dy - 6, K * q, { rot });
        });
        crowdFlash(g, b); hareOnArm(g, env, t, -16 * u, 0);
        // the hind feet drive off the ground a little before the beat
        for (const n of [-1, 0, 1, 2, 3, 4]) { const q = (b - n - 0.8) * 60 / 154; if (q < 0 || q > 1) continue; puff(g, env, n + 5, X - 420 - 900 * q, Y + 60 - 60 * q, 180 + 520 * q, 0.85 * (1 - q * 1.9)); burst(g, 'b02' + (n & 1), X - 400, Y + 62, q, { n: 420, drift: 700, v: 820, size: 1.1 }); }
        Cast.put(g, S, X, Y, K, { rot });
        D.glint(g, 1246 + go * 0.2, 331, 12, 0.8, 0.1); g.restore();
        flash(g, 0.35 * hit(b, 0, 9)); paper(g, env);
    });

    // ---- the run seen down its axis ------------------------------------------------------------------
    // Sand from its vanishing point at (0, 0): furrows that open towards us, painted once.
    const furrows = (env) => plate('furrows', env, (A, s, box) => A.per(s, box, (x, y, o, ix, iy) => {
        const X = x / Math.max(1, y), dr = 1 / (Math.max(1, y) * A.k), G = 0.42, c = X / G + 100 + 0.22 * Math.sin(X * 3.1), i = Math.floor(c), u = c - i, tone = 0.1 * (D.hash(i, 3, 9) - 0.5), arc = 60 / Math.max(2, y);
        let t = lerp(0.84 + tone, 0.38 + tone, 1 - Math.exp(-u * 2.6)) - 0.1 * smooth(0.6, 1, u); t = lerp(0.3, t, clamp(u * G / dr / 1.4));
        for (const [gap, amp, sd] of [[0.052, 0.1, 1], [0.017, 0.08, 2]]) { const vis = 1 - smooth(0.12, 0.4, dr / gap); if (vis <= 0) continue; const q = (X + (noise(arc * 2, i, sd) - 0.5) * 0.03) / gap, n = Math.floor(q), f = q - n; t += amp * vis * (0.2 + 0.8 * noise(arc * 1.6 + n * 3.3, n * 0.21, sd + 9)) * (f < 0.24 ? 1 - f / 0.24 * 1.7 : -0.7 + (f - 0.24) / 0.76 * 1.2); }
        const e = A.dot(ix, iy, 81); t += 0.1 * (noise(x * 0.7, y * 0.9, 31) - 0.5) + (e - 0.5) * 0.3 * smooth(0.05, 0.35, u) * smooth(0.95, 0.4, u) * smooth(20, 200, y) + (noise(arc * 1.5, i * 7.7, 55) - 0.5) * 0.16;
        const L = 0.5 + 0.62 * Math.exp(-((x / 620) ** 2) - ((y - 150) / 250) ** 2) - 0.25 * smooth(300, 760, y); t = t * (0.3 + 0.78 * L); D.SAND(t, o); const far = smooth(46, 4, y) * 0.6; o[0] = lerp(o[0], 236, far); o[1] = lerp(o[1], 178, far); o[2] = lerp(o[2], 96, far); return 1;
    }, 7), [-1000, 0, 2000, 760]);
    const RUSH = once('rush', () => { const R = Motion.rng('b1-rush'); return Array.from({ length: 90 }, () => ({ X: (R() - 0.5) * 5.2, u: R(), l: 0.1 + 0.2 * R(), w: 1 + 5 * R() ** 2, c: R() < 0.6 ? '#fff0c8' : '#3a2220', a: 0.2 + 0.45 * R() })); });
    // lines on that sand; f grows: they come towards us
    function rush(g, f, a = 1) { for (const p of RUSH) { const d = fract(p.u - f), y0 = 14 / (d * 0.9 + 0.012), y1 = 14 / (d * 0.9 + 0.012 + p.l * (d * 0.9 + 0.05)); if (y1 > 760) continue; const w0 = p.w * y0 / 420, w1 = p.w * y1 / 420; poly2(g, [[p.X * y0 - w0, y0], [p.X * y0 + w0, y0], [p.X * y1 + w1, y1], [p.X * y1 - w1, y1]], p.c, a * p.a); } }
    // A fan of light round (0, 0): every ray is cut on one side and sprayed on the other.
    const fanPlate = (env, n = 15) => plate('fan' + n, env, (A, s, box) => { const c0 = D.rgb('#ffe9b8'), c1 = D.rgb('#d9962f'), c2 = D.rgb('#2d5f8c'); A.per(s, box, (x, y, o, ix, iy) => {
        const r = Math.hypot(x, y), a = (Math.atan2(y, x) / TAU + 1) * n, u = a - Math.floor(a), edge = clamp(u * r * TAU / n * A.k * 0.7); let d = (1 - smooth(0, 0.92, u)) ** 1.1 * (0.16 + 0.84 * Math.exp(-r / 380)) * smooth(950, 700, r);
        const T = 0.08 + 0.84 * A.dot(ix, iy, 40), h = clamp((d - T) * 6.25 + 0.5); d += (h - d) * 0.4 * (1 - d); const m = Math.exp(-r / 170), q = smooth(200, 800, r); for (let j = 0; j < 3; j++) o[j] = lerp(lerp(c1[j], c2[j], q), c0[j], m); return d * edge; }, 0); }, [-950, -950, 1900, 1900], n);
    const fan = (g, env, x, y, rot, a, k = 1, n = 15) => { if (a > 0.004) lit(g, () => { g.translate(x, y); g.rotate(rot); g.scale(k, k); show(g, fanPlate(env, n)); }, 'screen', a); };

    // ---- the boxes ------------------------------------------------------------------------------------
    // Four bays seen from the front: (0, 0) is the ground in the middle; bay n is 190 wide, 262 high.
    const BAY = (n) => -535 + 62 + (n - 1) * 252 + 95;
    function enamel(A, s, x, y, r, n) {   // the round number plate
        const g = s.g, ring = g.createLinearGradient(x - r, y - r, x + r, y + r); ring.addColorStop(0, '#fffaf0'); ring.addColorStop(0.35, '#7fa0b8'); ring.addColorStop(0.5, '#0b1024'); ring.addColorStop(0.62, '#c58a3c'); ring.addColorStop(1, '#f8dc9a');
        g.fillStyle = '#060a18'; g.beginPath(); g.arc(x, y + 2, r * 1.24, 0, 7); g.fill(); g.fillStyle = ring; g.beginPath(); g.arc(x, y, r * 1.17, 0, 7); g.fill(); g.fillStyle = JK[n]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        const cut = (q) => q.arc(x, y, r, 0, 7), box = [x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6]; A.spray(s, A.pool(x + r * 0.3, y - r * 0.5, r * 1.1, { a0: 0.55 }), { color: '#fff2d2', cut, box, grain: 0.4 }); A.spray(s, A.fade(0, y + r, 0, y - r * 0.1, 0.7, 0), { color: '#0a0f26', cut, box, grain: 0.4 });
        g.save(); g.translate(x, y); g.scale(r / 27, r / 27); g.fillStyle = n === 3 ? '#121a34' : IVORY; D.numeral(g, n); g.restore();
    }
    const boxesPlate = (env) => plate('boxes', env, (A, s, box) => {
        const g = s.g, face = poly([[-548, 0], [-548, -352], [-520, -374], [520, -374], [548, -352], [548, 0]]); g.fillStyle = '#0c1836'; g.beginPath(); face(g); g.fill();
        A.spray(s, A.edge(face, 60, [0, -1], 0.9), { color: '#3f6d95', grain: 0.5, box, cut: face }); A.spray(s, A.fade(0, 0, 0, -200, 0.8, 0), { color: '#8a5a2c', grain: 0.6, box, cut: face });
        for (const [y, h, c] of [[-262, 4, '#ffe2a0'], [-272, 3, '#c78a37'], [-279, 2, '#7d5426'], [-344, 3, '#e6ab41']]) { g.fillStyle = c; g.fillRect(-548, y - 6, 1096, h); }
        for (let n = 1; n <= 4; n++) { const x = BAY(n); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x - 95, -258, 190, 258); g.restore(); enamel(A, s, x, -312, 32, n); }
        for (let i = 0; i < 5; i++) { const x = -504 + i * 252; D.tube(A, s, [[x - 14, 0, 9], [x - 14, -258, 9]]); D.tube(A, s, [[x + 14, 0, 9], [x + 14, -258, 9]]); }
        D.tube(A, s, [[-560, -372, 13], [560, -372, 13]]); for (const x of [-560, 560]) { g.fillStyle = '#e6ab41'; g.beginPath(); g.arc(x, -372, 14, 0, 7); g.fill(); }
    }, [-590, -400, 1180, 402]);
    const gatePlate = (env) => plate('gate', env, (A, s) => { for (let i = 0; i < 6; i++) { const x = -80 + i * 32; D.tube(A, s, [[x, -4, 4.6], [x, -254, 4.6]]); } for (const y of [-252, -132, -8]) D.tube(A, s, [[-93, y, 6], [93, y, 6]]); }, [-100, -264, 200, 268]);

    // the four, coming at us: a drawing of the front view by the moment of the stride
    // in the air between lo and hi of the stride: shorter from the ground up, and lifted
    const tuck = (b, lag, lo, hi, k) => { const u = fract(b + lag); return u >= lo && u < hi ? [0.86, k * (16 + 26 * Math.sin(Math.PI * (u - lo) / (hi - lo)))] : [1, 0]; };
    const front = (n, b, lag, k = 2.6, o = {}) => { const u = fract(b + lag), p = u < 0.38 ? 'front2' : u < 0.6 ? 'front3' : 'front1'; return Cast.dog('deco', p, { k, pose: { muzzle: 1, jacket: JK[n], coat: { 2: 'black', 3: 'brindle', 4: 'blue' }[n], ...o } }); };
    const shade = (g, x, y, w, a = 0.6) => { g.save(); g.globalAlpha *= a; const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, '#170b18'); G.addColorStop(0.55, 'rgba(23,11,24,.75)'); G.addColorStop(1, 'rgba(23,11,24,0)'); g.fillStyle = G; g.translate(x, y); g.scale(w, w * 0.2); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };

    // ---- the straight, as a place (rig/stage.js) ---------------------------------------------------------
    // One of the public on a tier, (0, 0) = the middle of the chest where the row in front hides it; 1 = a unit of the dogs (0.41 cm).
    function punter(g, R, x, y) {
        const coat = ['#16224a', '#4a1220', '#4b2f22', '#0c1226', '#2d4468', '#2a1c34', '#5a4630'][(R() * 7) | 0], w = 50 + 9 * R(), lean = (R() - 0.5) * 10, turn = R() < 0.62 ? 1 : R() < 0.6 ? -1 : 0, hat = (R() * 5) | 0, skin = R() < 0.8 ? ['#ffe0a8', '#c98a4c', '#5c3222'] : ['#d79a5c', '#8a5230', '#3a1e1a'], arm = R(), felt = ['#2b1a24', '#c9a36a', '#10183a', '#6d2a22', '#e2cfa4'][(R() * 5) | 0], lady = R() < 0.3;
        const grad = (x0, y0, x1, y1, ...c) => { const G = g.createLinearGradient(x0, y0, x1, y1); c.forEach((q, i) => G.addColorStop(i / (c.length - 1), q)); return G; }, sh = (pts, f) => { g.fillStyle = f; g.beginPath(); Galga.closed(g, pts); g.fill(); };
        g.save(); g.translate(x, y); const hx = lean, hy = -92 - 6 * R();
        if (arm < 0.17) { const s = R() < 0.5 ? 1 : -1, ax = s * (w * 0.8 + 10 * R()), ay = -150 - 50 * R(); sh([[s * w * 0.62, -40], [ax - 9, ay + 34], [ax - 8, ay], [ax + 8, ay], [ax + 11, ay + 34], [s * w, -22]], grad(ax - 12, 0, ax + 12, 0, '#080c1e', coat, mix(coat, '#ffe2a6', 0.5))); sh([[ax - 8, ay + 3], [ax - 9, ay - 13], [ax, ay - 19], [ax + 9, ay - 13], [ax + 8, ay + 3]], grad(ax - 9, 0, ax + 9, 0, skin[2], skin[1], skin[0])); if (R() < 0.7) { g.save(); g.translate(ax + 3, ay - 20); g.rotate(-0.3 + R() * 0.6); g.fillStyle = '#fff4d4'; g.fillRect(-5, -17, 11, 19); g.fillStyle = '#c8161d'; g.fillRect(-5, -12, 11, 3); g.restore(); } }
        sh([[-w, 60], [-w * 0.98, -10], [-w * 0.7, -36], [-14, -50], [14, -50], [w * 0.7, -36], [w * 0.98, -10], [w, 60]], grad(-w, 0, w, -14, '#070a1a', coat, coat, mix(coat, '#ffd890', 0.55)));
        if (!lady) { g.fillStyle = '#f3e6c8'; g.beginPath(); poly([[-13, -50], [13, -50], [0, -8]])(g); g.fill(); g.fillStyle = R() < 0.5 ? '#8e1620' : '#16305c'; g.beginPath(); poly([[-4, -47], [4, -47], [5, -20], [0, -10], [-5, -20]])(g); g.fill(); g.fillStyle = mix(coat, '#000000', 0.35); for (const s of [-1, 1]) { g.beginPath(); poly([[s * 13, -51], [s * 27, -42], [s * 20, -26], [0, -4]])(g); g.fill(); } }
        else sh([[-30, -44], [-10, -58], [12, -58], [32, -44], [20, -30], [0, -26], [-20, -30]], grad(-30, 0, 30, 0, '#2a1a28', '#a8763c', '#ffeec4'));
        sh([[hx - 9, -44], [hx - 9, hy + 18], [hx + 9, hy + 18], [hx + 9, -44]], grad(hx - 9, 0, hx + 9, 0, skin[2], skin[2], skin[1]));
        const f = turn; sh([[hx - 19, hy], [hx - 17, hy - 22], [hx, hy - 31], [hx + 17, hy - 22], [hx + 19 + (f > 0 ? 1 : 0), hy - 2], ...(f > 0 ? [[hx + 26, hy + 5], [hx + 19, hy + 10]] : []), [hx + 14, hy + 22], [hx + 3, hy + 29], [hx - 11, hy + 24], ...(f < 0 ? [[hx - 19, hy + 10], [hx - 26, hy + 5]] : [])], grad(hx - 20, 0, hx + 20, 0, skin[2], skin[1], skin[0], skin[0]));
        g.fillStyle = 'rgba(40,16,28,.8)'; if (f >= 0) { g.beginPath(); poly([[hx + 3, hy - 5], [hx + 15, hy - 5], [hx + 13, hy + 1], [hx + 5, hy + 1]])(g); g.fill(); } if (f <= 0) { g.beginPath(); poly([[hx - 15, hy - 5], [hx - 4, hy - 5], [hx - 6, hy + 1], [hx - 13, hy + 1]])(g); g.fill(); } g.fillRect(hx + f * 9 - 6, hy + 13, 12, 2.6);
        if (hat === 4 || lady) { sh([[hx - 23, hy - 2], [hx - 23, hy - 26], [hx - 6, hy - 41], [hx + 14, hy - 38], [hx + 24, hy - 20], [hx + 25, hy - 6], [hx, hy - 13]], grad(hx - 24, 0, hx + 24, -6, '#0a0a1c', felt, mix(felt, '#fff0c8', 0.6))); g.fillStyle = '#e6ab41'; g.fillRect(hx - 21, hy - 21, 43, 4); if (lady && R() < 0.5) { g.strokeStyle = '#ffe9b8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(hx + 18, hy - 20); g.quadraticCurveTo(hx + 34, hy - 52, hx + 16, hy - 70); g.stroke(); } }
        else { sh([[hx - 17, hy - 14], [hx - 16, hy - 42], [hx - 5, hy - 48], [hx + 1, hy - 44], [hx + 9, hy - 48], [hx + 17, hy - 40], [hx + 18, hy - 14]], grad(hx - 17, 0, hx + 18, 0, '#0a0a1c', felt, mix(felt, '#fff0c8', 0.55))); g.fillStyle = '#0b0c1e'; g.fillRect(hx - 17.5, hy - 23, 35, 8); sh([[hx - 34, hy - 12], [hx - 18, hy - 19], [hx + 18, hy - 19], [hx + 35, hy - 11], [hx + 16, hy - 7], [hx - 16, hy - 7]], grad(hx - 34, 0, hx + 34, 0, '#080818', felt, mix(felt, '#fff0c8', 0.75))); g.fillStyle = 'rgba(30,12,26,.55)'; g.fillRect(hx - 18, hy - 8, 37, 5); }
        if (arm > 0.88) { g.fillStyle = '#0b0c1e'; g.fillRect(hx + f * 6 - 14, hy - 8, 28, 13); for (const s of [-7, 7]) { const G = g.createRadialGradient(hx + f * 6 + s + 2, hy - 3, 0, hx + f * 6 + s, hy - 2, 7); G.addColorStop(0, '#ffffff'); G.addColorStop(0.5, '#e6ab41'); G.addColorStop(1, '#2a1830'); g.fillStyle = G; g.beginPath(); g.arc(hx + f * 6 + s, hy - 2, 6, 0, 7); g.fill(); } }
        g.restore();
    }
    // The stand seen square from the track: 3600 units long and it repeats; ground at y = 0, 1760 high.
    const SW = 3600, SH = 1760, standBox = [0, -SH, SW, SH];
    const standFace = (env) => once('standface', () => { const p = plate('standface', env, (A, s, box) => {
        const g = s.g, R = Motion.rng('standface'), band = (y0, y1, ...c) => { const G = g.createLinearGradient(0, -y0, 0, -y1); c.forEach((q, i) => G.addColorStop(i / (c.length - 1), q)); g.fillStyle = G; g.fillRect(0, -y1, SW, y1 - y0); }, spray = (fn, o) => A.spray(s, fn, { box, grain: 0.5, ...o });
        band(0, 1240, '#0a1230', '#0d1838', '#152450'); spray(A.fade(0, -1240, 0, -900, 0.9, 0), { color: '#8f5a24' });
        const ROWS = 8, P = (i) => 236 + i * 116;
        for (let i = ROWS - 1; i >= 0; i--) {
            const y = P(i); band(y - 96, y - 2, '#060a1a', '#0a1230'); for (let x = 20 + 50 * (i % 2); x < SW - 30; x += 92 + 22 * R()) if (R() < 0.94) punter(g, R, x, -y);
            band(y - 100, y - 74, '#0a1230', '#1c3056'); g.fillStyle = '#e6ab41'; g.fillRect(0, -y + 72, SW, 3.4); g.fillStyle = '#7d5426'; g.fillRect(0, -y + 79, SW, 2); spray(A.fade(0, -y + 100, 0, -y - 30, 0.62 * (1 - i / 14), 0), { color: '#0b1230' });
        }
        spray(A.fade(0, -230, 0, -760, 0.55, 0), { color: '#0a1430' });
        // columns, one every 600, fluted, with a lamp
        for (let x = 300; x < SW; x += 600) { const G = g.createLinearGradient(x - 34, 0, x + 34, 0); [[0, '#050814'], [0.3, '#152a58'], [0.42, '#0c1836'], [0.56, '#3f6d95'], [0.66, '#152a58'], [0.8, '#a9c3cc'], [0.88, '#fff2d2'], [1, '#6b4420']].forEach(([u, c]) => G.addColorStop(u, c)); g.fillStyle = G; g.fillRect(x - 34, -1250, 68, 1050); for (const [w, h, y, c] of [[104, 18, 1250, '#e6ab41'], [88, 14, 1232, '#8a5a2c'], [96, 16, 214, '#e6ab41']]) { g.fillStyle = c; g.fillRect(x - w / 2, -y, w, h); } spray(A.pool(x + 6, -1130, 210, { a0: 0.8, p: 1.4 }), { color: '#ffd48a', grain: 0.35, box: [x - 220, -1350, 440, 440] }); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x + 4, -1130, 19, 27, 0, 0, 7); g.fill(); }
        // the canopy: a long nose with three lines of light, setbacks above it with fins and flags
        band(1240, 1330, '#0c1838', '#2f5b86'); for (const [y, h, c] of [[1250, 9, '#fff0c4'], [1270, 6, '#e6ab41'], [1286, 5, '#b87a2c'], [1326, 5, '#fff2d2']]) { g.fillStyle = c; g.fillRect(0, -y - h, SW, h); }
        for (let x = 15; x < SW; x += 30) { const G = g.createRadialGradient(x, -1240, 0, x, -1240, 11); G.addColorStop(0, '#ffffff'); G.addColorStop(0.4, '#ffe6ad'); G.addColorStop(1, 'rgba(230,171,65,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, -1240, 11, 0, 7); g.fill(); }
        for (let i = 0; i < 3; i++) { const x = 600 + i * 1200, step = [[520, 1330, 1440, '#101f45'], [390, 1440, 1540, '#0d1a3d'], [230, 1540, 1650, '#0a1430']]; for (const [w, a, b, c] of step) { g.fillStyle = c; g.fillRect(x - w, -b, w * 2, b - a); spray(A.fade(0, -b, 0, -b + 70, 0.8, 0), { color: '#4a78a0', box: [x - w, -b, w * 2, b - a] }); g.fillStyle = '#e6ab41'; g.fillRect(x - w, -b, w * 2, 5); g.fillStyle = '#7d5426'; g.fillRect(x - w, -b + 11, w * 2, 3); } for (let j = -3; j <= 3; j++) { const G = g.createLinearGradient(x + j * 46 - 9, 0, x + j * 46 + 9, 0); G.addColorStop(0, '#060a1a'); G.addColorStop(0.7, '#c58a3c'); G.addColorStop(1, '#fff2d2'); g.fillStyle = G; const h = 330 - Math.abs(j) * 48; g.fillRect(x + j * 46 - 9, -1330 - h, 18, h); } }
        for (let x = 60; x < SW; x += 300) { g.fillStyle = '#c9d3d6'; g.fillRect(x - 2, -1720, 4, 390); g.fillStyle = (x / 300 | 0) % 2 ? RED : IVORY; g.beginPath(); g.moveTo(x, -1715); g.bezierCurveTo(x - 50, -1735, x - 80, -1690, x - 132, -1700); g.lineTo(x - 126, -1660); g.bezierCurveTo(x - 80, -1652, x - 50, -1690, x, -1668); g.fill(); }
        // the wall of the track: panels with a sun, a brass rail, a kerb
        band(0, 200, '#0b1430', '#16264e'); for (let x = 0; x < SW; x += 300) { const X = x + 150; g.save(); g.beginPath(); g.rect(x + 12, -168, 276, 132); g.clip(); g.fillStyle = (x / 300) % 2 ? '#6d0f18' : '#12305c'; g.fillRect(x, -200, 300, 200); for (let j = 0; j < 13; j++) { const a = Math.PI + j * Math.PI / 12, c = j % 2 ? '#e6ab41' : (x / 300) % 2 ? '#c8161d' : '#2c69a0'; g.fillStyle = c; g.beginPath(); g.moveTo(X, -36); g.lineTo(X + Math.cos(a - 0.1) * 260, -36 + Math.sin(a - 0.1) * 260); g.lineTo(X + Math.cos(a + 0.1) * 260, -36 + Math.sin(a + 0.1) * 260); g.fill(); } for (const [r, c] of [[62, '#0b1430'], [54, '#e6ab41'], [44, '#fff0c4'], [30, '#c8161d']]) { g.fillStyle = c; g.beginPath(); g.arc(X, -36, r, Math.PI, 0); g.fill(); } g.restore(); spray(A.fade(0, -30, 0, -150, 0.6, 0), { color: '#0a1024', box: [x + 12, -168, 276, 132] }); spray(A.fade(x + 288, -168, x + 180, -100, 0.55, 0), { color: '#fff2d2', box: [x + 12, -168, 276, 132] }); g.strokeStyle = '#e6ab41'; g.lineWidth = 4; g.strokeRect(x + 12, -168, 276, 132); }
        for (const [y, h, c] of [[176, 26, '#0a0f26'], [180, 7, '#7d5426'], [186, 8, '#e6ab41'], [193, 4, '#fffaf0'], [0, 24, '#4a2f2a'], [20, 5, '#d8b078']]) { g.fillStyle = c; g.fillRect(0, -y - h, SW, h); }
    }, standBox); return Stage.mips({ c: p.c, u: SW / p.c.width, len: SW, top: SH }); });

    // ---- the boxes, a building: a room behind each gate, a front with a step and a crown ------------------------
    const FRONT = [-640, -520, 1280, 524], DEEP = 470;
    const frontPlate = (env) => plate('front', env, (A, s, box) => {
        const g = s.g, spray = (fn, o) => A.spray(s, fn, { box, grain: 0.5, ...o }), solid = (p, c) => { g.fillStyle = c; g.beginPath(); p(g); g.fill(); };
        // the crown: a stepped back with rays, and a round-shouldered body before it
        const crown = poly([[-330, -372], [-330, -410], [-262, -410], [-262, -442], [-186, -442], [-186, -474], [-96, -474], [-96, -500], [96, -500], [96, -474], [186, -474], [186, -442], [262, -442], [262, -410], [330, -410], [330, -372]]); solid(crown, '#0a1430');
        g.save(); g.beginPath(); crown(g); g.clip(); for (let j = 0; j <= 22; j++) { const a = Math.PI + j * Math.PI / 22, G = g.createRadialGradient(0, -372, 60, 0, -372, 330); G.addColorStop(0, '#ffe2a0'); G.addColorStop(0.5, '#c58a3c'); G.addColorStop(1, '#4a2a18'); g.fillStyle = j % 2 ? G : '#12244c'; g.beginPath(); g.moveTo(0, -372); g.lineTo(Math.cos(a - 0.072) * 420, -372 + Math.sin(a - 0.072) * 420); g.lineTo(Math.cos(a + 0.072) * 420, -372 + Math.sin(a + 0.072) * 420); g.fill(); } for (const [r, c] of [[66, '#0b1024'], [60, '#fff0c4'], [52, RED], [30, '#fff0c4'], [22, '#0b1024']]) { g.fillStyle = c; g.beginPath(); g.arc(0, -372, r, Math.PI, 0); g.fill(); } g.restore();
        spray(A.edge(crown, 26, [0.5, -1], 0.9), { color: '#fff2d2', cut: crown }); g.strokeStyle = '#e6ab41'; g.lineWidth = 3.4; g.beginPath(); crown(g); g.stroke();
        const body = (q) => { q.moveTo(-620, 0); q.lineTo(-620, -300); q.quadraticCurveTo(-620, -374, -546, -374); q.lineTo(546, -374); q.quadraticCurveTo(620, -374, 620, -300); q.lineTo(620, 0); q.closePath(); }; solid(body, '#0c1836');
        spray(A.edge(body, 70, [0.3, -1], 0.9), { color: '#4a7ca6', cut: body }); spray(A.fade(0, 0, 0, -210, 0.85, 0), { color: '#8a5a2c', cut: body, grain: 0.6 }); spray(A.fade(620, 0, 520, 0, 0.7, 0), { color: '#ffe0a0', cut: body, grain: 0.5 }); spray(A.fade(-620, 0, -500, 0, 0.8, 0), { color: '#050812', cut: body });
        // speed lines in brass that go round the corners
        for (const [y, h, c, l] of [[-262, 5, '#ffe2a0', '#6b4420'], [-273, 3.4, '#c78a37', '#4a2a18'], [-281, 2.4, '#7d5426', '#2a1830'], [-352, 4, '#e6ab41', '#5b3a1c'], [-360, 2, '#8a5a2c', '#2a1830']]) { g.fillStyle = l; g.fillRect(-616, y - 6 + h, 1232, 2.4); g.fillStyle = c; g.fillRect(-616, y - 6, 1232, h); }
        for (let n = 1; n <= 4; n++) { const x = BAY(n); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x - 95, -258, 190, 262); g.restore(); enamel(A, s, x, -316, 33, n);
            for (const m of [-1, 1]) for (let j = 0; j < 3; j++) { const X = x + m * (52 + j * 15), G = g.createLinearGradient(X - 4, 0, X + 4, 0); G.addColorStop(0, '#0a1024'); G.addColorStop(0.6, '#e6ab41'); G.addColorStop(1, '#fff6dc'); g.fillStyle = G; g.fillRect(X - 3.4, -342 + j * 9, 6.8, 52 - j * 18); }   // fins at both sides of the number
        }
        for (let i = 0; i < 5; i++) { const x = -504 + i * 252; for (const [dx, r] of [[-20, 7], [0, 11], [20, 7]]) D.tube(A, s, [[x + dx, 2, r], [x + dx, -258, r]]); g.fillStyle = '#0a0f26'; g.fillRect(x - 33, -16, 66, 18); g.fillStyle = '#e6ab41'; g.fillRect(x - 33, -18, 66, 3.4); g.fillRect(x - 33, -258, 66, 5); for (const [u, v] of [[-26, -8], [26, -8]]) { g.fillStyle = '#fff2d2'; g.beginPath(); g.arc(x + u, v, 2.4, 0, 7); g.fill(); } }
        for (const m of [-1, 1]) { g.fillStyle = '#e6ab41'; g.beginPath(); g.arc(m * 575, -316, 19, 0, 7); g.fill(); const G = g.createRadialGradient(m * 575 + 4, -320, 0, m * 575, -316, 15); G.addColorStop(0, '#ffffff'); G.addColorStop(0.5, '#ffe6ad'); G.addColorStop(1, '#c78a37'); g.fillStyle = G; g.beginPath(); g.arc(m * 575, -316, 14.5, 0, 7); g.fill(); }
        // rivets along the lintel
        for (let x = -590; x <= 590; x += 24) { g.fillStyle = '#050814'; g.beginPath(); g.arc(x, -287.6, 2.5, 0, 7); g.fill(); g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(x + 0.6, -288.4, 1.3, 0, 7); g.fill(); }
    }, FRONT);
    // a room: floor, walls, ceiling and the planks of the back door, in the lens of the set; blaze: how lit it is
    function room(g, cam, n, blaze, dim) {
        const X = BAY(n), P = (x, y, s) => { const q = Stage.at(cam, x, y, s); return [q[0], q[1]]; }, q = (a, c) => { g.fillStyle = c; g.beginPath(); poly(a.map((v) => P(...v)))(g); g.fill(); }, W = 95, H = 258, L = (a, b) => mix(a, b, clamp(0.12 + blaze * 0.88)), B = -DEEP;
        const wallG = (x0, x1, c0, c1) => { const a = P(x0, 0, 0), b = P(x1, 0, B), G = g.createLinearGradient(a[0], 0, b[0] + (Math.abs(b[0] - a[0]) < 1 ? 1 : 0), 0); G.addColorStop(0, c0); G.addColorStop(1, c1); return G; };
        q([[X - W, 0, B], [X + W, 0, B], [X + W, H, B], [X - W, H, B]], L('#120c1e', '#ffe2a0')); for (let i = 0; i < 6; i++) q([[X - W + i * 32, 0, B], [X - W + i * 32 + 2.4, 0, B], [X - W + i * 32 + 2.4, H, B], [X - W + i * 32, H, B]], L('#05060f', '#8a4f1e')); for (const y of [60, 200]) q([[X - W, y, B], [X + W, y, B], [X + W, y + 16, B], [X - W, y + 16, B]], L('#0a0814', '#a8662c'));
        g.fillStyle = wallG(X - W, X - W, L('#070914', '#6b3a1c'), L('#1c1220', '#ffd07a')); for (const m of [-1, 1]) { g.fillStyle = wallG(X + m * W, X + m * W, L('#070914', '#7a4420'), L('#1c1220', '#ffcf7c')); g.beginPath(); poly([P(X + m * W, 0, 0), P(X + m * W, 0, B), P(X + m * W, H, B), P(X + m * W, H, 0)])(g); g.fill(); for (let y = 32; y < H; y += 32) q([[X + m * W, y, 0], [X + m * W, y, B], [X + m * W, y + 2, B], [X + m * W, y + 2, 0]], L('#030408', '#5a2c14')); for (let i = 1; i < 4; i++) q([[X + m * W, 0, B * i / 4], [X + m * W, 0, B * i / 4 - 7], [X + m * W, H, B * i / 4 - 7], [X + m * W, H, B * i / 4]], L('#05060f', '#5a2c14')); }
        q([[X - W, H, 0], [X + W, H, 0], [X + W, H, B], [X - W, H, B]], L('#04050c', '#5a2c14')); q([[X - W, 0, 0], [X + W, 0, 0], [X + W, 0, B], [X - W, 0, B]], L('#1a1218', '#c98a44'));
        const R = Motion.rng('straw' + n); g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = X + (R() - 0.5) * 180, s = -R() * DEEP * 0.9, a = R() * 6.3, l = 8 + 14 * R(), p = P(x, 2, s), e = P(x + Math.cos(a) * l, 2 + 5 * R(), Math.min(0, s + Math.sin(a) * l)); g.strokeStyle = L(['#2a1c1c', '#33241c'][i % 2], ['#ffe6a8', '#8a5a26'][i % 2]); g.lineWidth = Math.max(0.6, 1.6 * cam.f / (cam.s - s)); g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.stroke(); }
        if (dim > 0.01) lit(g, () => { const p = P(X, 190, B * 0.75), r = 170 * cam.f / (cam.s - B * 0.75), G = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); G.addColorStop(0, `rgba(255,240,200,${0.9 * dim})`); G.addColorStop(0.3, `rgba(255,200,110,${0.5 * dim})`); G.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = G; g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }, 'screen');
    }
    // a gate of bars hung from the lintel; up: 0 shut … 1 thrown up and out
    function gate(g, cam, n, up) {
        const X = BAY(n), a = up * 1.5, P = (x, d) => Stage.at(cam, x, 256 - d * Math.cos(a), 6 + d * Math.sin(a)), bar = (A, B, w) => { const p = P(...A), q = P(...B); if (p[3] < 40 || q[3] < 40) return; const nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny) || 1, W = (k, z) => [nx / l * k * z, ny / l * k * z]; const quad = (r, o, c) => { const u = W(p[2] * w, r + o), v = W(q[2] * w, r + o), u2 = W(p[2] * w, -r + o), v2 = W(q[2] * w, -r + o); g.fillStyle = c; g.beginPath(); g.moveTo(p[0] + u[0], p[1] + u[1]); g.lineTo(q[0] + v[0], q[1] + v[1]); g.lineTo(q[0] + v2[0], q[1] + v2[1]); g.lineTo(p[0] + u2[0], p[1] + u2[1]); g.fill(); }; quad(1, 0, '#070b18'); quad(0.72, 0.08, '#32496a'); quad(0.36, -0.22, '#c9d6da'); quad(0.14, -0.3, '#ffffff'); };
        for (let i = 0; i < 7; i++) bar([X - 84 + i * 28, 2], [X - 84 + i * 28, 252], 3.4); for (const d of [4, 92, 172, 250]) bar([X - 92, d], [X + 92, d], d === 4 || d === 250 ? 6 : 4.4);
    }
    // the inside rail: a tube on brass posts, with the wire the hare runs on
    function insideRail(g, cam, X, S0, y = 88) {
        const col = (Z) => clamp(1 - Z / 9000); for (let i = 46; i >= 0; i--) { const s = Math.floor((cam.s - 60) / 210) * 210 - i * 210, a = Stage.at(cam, X, 0, s), b = Stage.at(cam, X, y, s); if (a[3] < 60) continue; const w = a[2] * 5; for (const [r, o, c] of [[1, 0, '#070b18'], [0.7, 0.1, '#5b3a1c'], [0.4, 0.2, '#e6ab41'], [0.15, 0.32, '#fff6dc']]) { g.globalAlpha = col(a[3]); g.fillStyle = c; g.fillRect(a[0] + (o - r) * w, b[1], 2 * r * w, a[1] - b[1]); } }
        g.globalAlpha = 1; const near = Stage.at(cam, X, y, cam.s - 60), far = Stage.at(cam, X, y, cam.s - 9000); for (const [r, o, c] of [[7, 0, '#070b18'], [5.4, 0.8, '#7fa0b8'], [3.4, 1.8, '#dfe8ea'], [1.2, 3, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(near[0], near[1] - (o + r) * near[2]); g.lineTo(far[0], far[1] - (o + r) * far[2]); g.lineTo(far[0], far[1] + (r - o) * far[2]); g.lineTo(near[0], near[1] + (r - o) * near[2]); g.fill(); } void S0;
    }

    // ---- four dogs of the race on the body of rig/ --------------------------------------------------------------
    const COAT = { 2: 'black', 3: 'brindle', 4: 'blue' }, LIT = [0.36, -0.5, 0.79];
    // → { b, c, put(g), near(z) }: she as the lens sees her
    function racer(env, cam, n, P, place, o = {}) {
        const Z = place.Z, k = cam.f / Math.max(40, Z), lens = Rig.lens(cam, place), b = Rig.shoot(P, lens, { res: env.k * (o.res ?? 1), clip: [-60, -60, 1660, 960], jacket: 1, number: n, numeral: D.numeral, cap: !COAT[n], fine: k > 1.4 ? 1 : 2 }); if (!b) return null;
        const r = D.dog(Cast.air, b, b.s, { light: LIT }); D.face(Cast.air, r, { light: LIT, muzzle: true, level: 0 }); if (COAT[n]) Rig.coat(b, r.c, COAT[n]); if (JK[n] !== RED) Rig.dye(b, r.c, JK[n]);
        const cut = (z) => { const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const q = c.getContext('2d'); q.drawImage(r.c, 0, 0); const im = q.getImageData(0, 0, b.w, b.h); for (let i = 0; i < b.w * b.h; i++) if (b.A[i] ? b.DEP[i] > z : 0) im.data[i * 4 + 3] = 0; q.putImageData(im, 0, 0); return c; };
        return { b, c: r.c, put: (g) => b.put(g, r.c), near: (g, z) => b.put(g, cut(z)) };
    }

    // B01: the gates fly up; the lens runs backwards before the four. B34, the same picture lost: she comes last.
    // back → front: sky · disc · fan · the far stand · side stands · sand · rail · rooms · dogs still inside · the front · gates ·
    // by depth: each dog's shadow, dust, dog, its sand · grains at the lens · paper
    const runOf = (key, fn) => once("run" + key, fn);
    function burstOut(g, env, sh, o) {
        const b = beatOf(sh), sec = (q) => q * 60 / 154, run = runOf(sh.id, () => ({ lens: Run.race(o.lens, { s0: 1290, rate: () => 0, to: 6 }), dogs: o.dogs.map((d) => ({ ...d, r: Run.race([[0, 0], [d.go, 0], [d.go + 0.42, 760 * d.v], [d.go + 1.5, 1040 * d.v], [6, 1060 * d.v]], { s0: -165, u0: d.u0 ?? 0.605, to: 6 }) })) }));
        const cs = run.lens.s(b), cv = run.lens.v(b), kick = hit(b, o.open, 2.4), cam = { f: 1250, cx: 800, horizon: lerp(405, 372, smooth(0.2, 3, b)), h: lerp(122, 98, smooth(0.2, 2.6, b)) + (o.rise ?? 62) * smooth(2.3, 3.9, b), s: cs, X: (o.camX ?? 0) * smooth(0.4, 3, b) }, box = [-130, -130, 1860, 1160], res = env.k, smear = Math.max(4, Math.abs(cv) * 0.045), blaze = 1 - smooth(o.open + 0.15, o.open + 1.7, b), up = 1 - (1 - clamp((b - o.open) / 0.42)) ** 2.2, end = -(o.back ?? 2600);
        const world = once('b1-world' + env.k, () => { const c = document.createElement('canvas'); c.width = Math.ceil(box[2] * res); c.height = Math.ceil(box[3] * res); return c; }), w = world.getContext('2d'); w.setTransform(res, 0, 0, res, -box[0] * res, -box[1] * res); w.globalAlpha = 1; w.globalCompositeOperation = 'source-over'; w.imageSmoothingQuality = 'high';
        w.save(); w.translate(800, 450); w.scale(1.18, 1.18); w.translate(-800, -450); show(w, skyPlate(env), 800 - DISC.x, cam.horizon - 60 - DISC.y); w.restore();
        w.save(); w.translate(800, cam.horizon - 70); w.scale(0.86, 0.86); show(w, discPlate(env), -DISC.x, -DISC.y); w.restore(); fan(w, env, 800, cam.horizon - 60, b * 0.06, o.light * (0.42 + 0.5 * kick), 1.25, 15);
        const T = standFace(env), far = Stage.at(cam, 0, 0, end); { const k = far[2], h = T.top * k; for (let i = -2; i < 2; i++) w.drawImage(T.mips[2], 800 + (i * SW + 300) * k, far[1] - h, SW * k + 0.5, h); lit(w, () => { const G = w.createLinearGradient(0, far[1] - h, 0, far[1]); G.addColorStop(0, 'rgba(18,36,76,.55)'); G.addColorStop(1, 'rgba(236,160,80,.35)'); w.fillStyle = G; w.fillRect(-140, far[1] - h * 0.86, 1900, h * 0.86); }, 'source-over', 0.8); }
        const bell = (x, w) => Math.exp(-((x / w) ** 2)), lamp = (X, s) => 0.62 + 0.5 * bell(((((s + 700) % 1700) + 1700) % 1700) - 850, 420) * bell(X - 120, 700) + blaze * o.light * Math.exp(-Math.max(0, s) / 260) * smooth(-10, 30, s) * [1, 2, 3, 4].reduce((a, n) => a + bell(X - BAY(n) * (1 + s / 900), 105), 0) - 0.25 * smooth(500, 1200, Math.abs(X));
        Stage.ground(cam, { box, res, smear, light: lamp, contrast: 1.05 }).put(w);
        for (const m of [-1, 1]) Stage.wall(w, cam, m * 1180, T, { canvas: world, box, res, smear: smear * 5.5, from: m * 700, far: cam.s - end });
        { // the stands go back into the night, darkest at the edges of the picture, so that the four are the light
            const G = w.createLinearGradient(-130, 0, 1730, 0); [[0, 0.6], [0.2, 0.42], [0.36, 0.14], [0.5, 0], [0.64, 0.14], [0.8, 0.42], [1, 0.6]].forEach(([u, a]) => G.addColorStop(u, `rgba(8,16,44,${a})`)); w.fillStyle = G; w.fillRect(-130, -130, 1860, cam.horizon + 130 + 40); }
        insideRail(w, cam, -880); insideRail(w, cam, 900);
        // the dogs of this frame
        const L = run.dogs.map((d) => { const s = d.r.s(b), X = lerp(BAY(d.n), d.X, smooth(60, 1900, s)) + (d.dx ?? 0) * smooth(1500, 3600, s), e = 0.02, dX = (lerp(BAY(d.n), d.X, smooth(60, 1900, d.r.s(b + e))) - lerp(BAY(d.n), d.X, smooth(60, 1900, d.r.s(b - e)))), dS = d.r.s(b + e) - d.r.s(b - e), turn = Math.PI / 2 - (dS > 1 ? Math.atan2(dX, dS) : 0); return { d, s, X, Z: cs - s, turn, P: d.r.pose(b, { ...(s < -100 ? { jaw: 0.1 } : {}) }) }; }).sort((p, q) => q.Z - p.Z);
        const at = (X, y, s) => Stage.at(cam, X, y, s), F = at(0, 0, 0);
        g.save(); Motion.cam(g, env, 800, 450, 1.05 + (o.punch ?? 0.1) * (1 - out(0.05, 1.2, b)), o.tilt + 0.01 * Math.sin(b * 2)); g.translate(8 * kick * Math.sin(b * 41), 11 * kick * Math.cos(b * 37));
        g.drawImage(world, box[0], box[1], box[2], box[3]);
        for (let n = 1; n <= 4; n++) room(g, cam, n, blaze * o.light, (0.25 + 0.75 * kick) * Math.max(blaze, 0.1) * o.light);
        for (const q of L) { if (q.Z < 95) continue; q.pic = racer(env, cam, q.d.n, q.P, { X: q.X, Z: q.Z, turn: q.turn }); if (q.pic && q.s < 170) { Rig.shadow(q.P, cam, { X: q.X, Z: q.Z, turn: q.turn }, [0.1, -0.5]).put(g, 0.5 * blaze); q.pic.put(g); } }
        g.save(); g.translate(F[0], F[1]); g.scale(F[2], F[2]); show(g, frontPlate(env)); g.restore();
        for (let n = 1; n <= 4; n++) gate(g, cam, n, up);
        const dust = []; for (const q of L) for (const f of q.d.r.falls) { const age = sec(b - f.b); if (age <= 0 || age > 0.75) continue; dust.push({ Z: cs - (f.s - 40 - 260 * age), f: { key: 'b01' + q.d.n + f.key, X: q.X + f.z, s: f.s }, age, hind: f.leg[0] === 'h', n: q.d.n }); }
        const things = [...L.filter((q) => q.pic).map((q) => ({ Z: q.Z, q })), ...dust].sort((p, q) => q.Z - p.Z);
        for (const q of L) if (q.pic) Rig.shadow(q.P, cam, { X: q.X, Z: q.Z, turn: q.turn }, [-0.55, 0.3], { clip: [-60, cam.horizon, 1660, 960] }).put(g, 0.72 * smooth(-40, 160, q.s));
        for (const e of things) {
            if (e.q) { if (e.q.s < 170) e.q.pic.near(g, cs); else e.q.pic.put(g); continue; }
            const p = at(e.f.X, 14 + 60 * e.age, e.f.s - 300 * e.age); if (p[3] > 70) puff(g, env, e.f.key.length + e.n, p[0], p[1], p[2] * (90 + 420 * e.age) * (e.hind ? 1.25 : 0.8), clamp(0.62 * (1 - e.age / 0.75) * (1.4 - p[2] * 0.12)), e.age);
            Stage.spray(g, cam, e.f, e.age, { n: e.hind ? 420 : 200, v: e.hind ? 1150 : 700, cv: cv / sec(1) });
        }
        g.restore(); return { up, kick };
    }
    Film.add('B01', (g, s, sh, env) => {
        const b = beatOf(sh); burstOut(g, env, sh, { open: 0.05, tilt: -0.05, light: 1, camX: -20, lens: [[0, -40], [0.3, 0], [1.3, 700], [2.3, 1000], [6, 1010]], dogs: [{ n: 1, X: -30, go: 0.2, v: 1.17, u0: 0.605 }, { n: 2, X: -270, go: 0.34, v: 1.04, u0: 0.62 }, { n: 3, X: 225, go: 0.3, v: 1.08, u0: 0.6 }, { n: 4, X: 470, go: 0.42, v: 1.0, u0: 0.61 }] });
        flash(g, 0.4 * hit(b, 0.05, 7)); paper(g, env);
    });
    Film.add('B34', (g, s, sh, env) => {
        const b = beatOf(sh); burstOut(g, env, sh, { open: 0.1, tilt: 0.05, punch: 0.1, light: 0.5, camX: 30, lens: [[0, -40], [0.3, 0], [1.3, 700], [2.3, 1000], [6, 1010]], dogs: [{ n: 4, X: 210, go: 0.2, v: 1.17 }, { n: 3, X: -190, go: 0.3, v: 1.12 }, { n: 2, X: 120, go: 0.4, v: 1.05 }, { n: 1, X: -330, go: 0.95, v: 0.96 }] });
        flash(g, 0.5 * hit(b, 0, 8)); g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.35; g.fillStyle = '#808080'; g.fillRect(0, 0, 1600, 900); g.restore(); paper(g, env);
    });

    // ---- speed as a wall of light ---------------------------------------------------------------------
    // What a shutter makes of a stadium that goes by: long streaks, periodic along x (2000 units), so that it can run for ever.
    const pn = (x, y, s, per) => { const xi = Math.floor(x), yi = Math.floor(y), m = (q) => ((q % per) + per) % per; let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = D.hash, a = h(m(xi), yi, s), b = h(m(xi + 1), yi, s), c = h(m(xi), yi + 1, s), d = h(m(xi + 1), yi + 1, s); return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v; };
    const NIGHTWALL = [[0, '#060b1c'], [0.12, '#0c1838'], [0.24, '#1d3a68'], [0.3, '#0c1636'], [0.36, '#6b4420'], [0.4, '#e6ab41'], [0.43, '#8a4f1e'], [0.47, '#101b3c'], [0.62, '#16244c'], [0.72, '#0a1230'], [0.77, '#254478'], [0.8, '#e6ab41'], [0.82, '#40200f'], [0.86, '#0b0a1e'], [1, '#221d36']];
    const GREYWALL = [[0, '#0a1024'], [0.2, '#1d3154'], [0.34, '#5f7f9f'], [0.44, '#c3cdcb'], [0.5, '#6f8db0'], [0.6, '#22375c'], [0.72, '#0f1a36'], [0.8, '#8fa0b0'], [0.84, '#1a2848'], [1, '#0a1024']];
    const EMBERWALL = [[0, '#1a0a14'], [0.18, '#4b1016'], [0.34, '#a8161d'], [0.42, '#e6ab41'], [0.48, '#c8161d'], [0.6, '#5a0d16'], [0.75, '#200a16'], [0.82, '#c78a37'], [0.86, '#2a0d16'], [1, '#0b0a1e']];
    const wall = (env, name, stops) => plate('wall-' + name, env, (A, s, box) => { const R = D.ramp(stops); A.per(s, box, (x, y, o) => {
        const v = (y + 60) / 1020, a = pn(x / 200, y / 2.2, 1, 10), b = pn(x / 100, y / 9, 2, 20), c = pn(x / 400, y / 40, 3, 5), d = pn(x / 250, y / 4.5, 7, 8);
        R(clamp(v + (c - 0.5) * 0.035 + (b - 0.5) * 0.05 + (a - 0.5) * 0.03), o); const l = 0.72 + 0.56 * a, hi = smooth(0.74, 0.98, d) * smooth(0.1, 0.35, v) * 0.5; for (let j = 0; j < 3; j++) { o[j] *= l; o[j] += ([255, 236, 196][j] - o[j]) * hi; } return 1; }, 9); }, [0, -60, 2000, 1020], JSON.stringify(stops));
    const runWall = (g, p, off, dy = 0) => { const x = -(((off % 2000) + 2000) % 2000); for (let i = -1; i < 3; i++) if (x + i * 2000 < 1900 && x + (i + 1) * 2000 > -300) show(g, p, x + i * 2000, dy); };
    // lines of air, tapered to nothing at the back
    const airLines = (seed, n) => once('air' + seed + n, () => { const R = Motion.rng('b1-air' + seed); return Array.from({ length: n }, () => ({ y: R(), u: R(), l: 300 + 900 * R(), w: 1 + 6 * R() ** 3, v: 0.7 + 0.6 * R(), a: 0.25 + 0.6 * R() })); });
    function air(g, s, seed, n, { y0 = 0, y1 = 900, speed = 5200, c = '255,246,222', a = 1, k = 1 } = {}) { for (const p of airLines(seed, n)) { const S = 1600 + p.l * 2, x = 1600 + p.l - ((p.u * S + s * speed * p.v) % S), y = lerp(y0, y1, p.y), G = g.createLinearGradient(x, 0, x + p.l, 0); G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(0.16, `rgba(${c},${p.a * a})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + p.l * 0.1, y - p.w * k, x + p.l * 0.24, y - p.w * k * 0.8); g.lineTo(x + p.l, y); g.lineTo(x + p.l * 0.24, y + p.w * k * 0.8); g.quadraticCurveTo(x + p.l * 0.1, y + p.w * k, x, y); g.fill(); } }
    // sand in the air that goes by, near
    const gritOf = (seed, n) => once('grit' + seed + n, () => { const R = Motion.rng('b1-grit' + seed); return Array.from({ length: n }, () => ({ x: R(), y: R(), r: 1 + 4 * R() ** 3, v: 0.6 + R(), w: R() * 6, t: (R() * 5) | 0 })); });
    function grit(g, s, seed, n, { y0 = 200, y1 = 900, speed = 2600, size = 1 } = {}) { g.lineCap = 'round'; for (const p of gritOf(seed, n)) { const x = 1700 - ((p.x * 1800 + s * speed * p.v) % 1800), y = lerp(y0, y1, p.y) + 14 * Math.sin(s * 5 + p.w), r = p.r * size; g.strokeStyle = TONES[p.t]; g.lineWidth = r * 1.15; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.min(60, speed * p.v / 90) * (0.4 + r * 0.12), y - 1); g.stroke(); } }

    // ---- B03 · from just ahead of the hare ---------------------------------------------------------------
    // back → front: the straight behind (sky, disc, stands, sand, lines) · the four, far to near · the arm · the hare ·
    // what its flank mirrors · glints · air lines · paper
    // The straight with its two stands, seen down its axis: vanishing point at (800, 330). Sand comes from `furrows`.
    const avenue = (env) => plate('avenue', env, (A, s) => {
        const g = s.g, vx = 800, vy = 330, R = Motion.rng('avenue'), full = [-48, -48, 1696, 430]; D.sky(A, s, { horizon: 330, disc: { x: 800, y: 296, r: 200 } });
        D.moon(A, s, { x: vx, y: 296, r: 172 });
        for (const m of [-1, 1]) {
            const P = (d, h) => [vx + m * 1000 / d, vy + h * 1000 / d], q = (d0, h0, d1, h1) => poly([P(d0, h0), P(d1, h0), P(d1, h1), P(d0, h1)]), far = 9, near = 1.1;
            // canopy, wall behind, tiers from the last to the first, wall of the track
            const back = poly([P(near, -0.36), P(far, -0.36), P(far, 0.04), P(near, 0.04)]); g.fillStyle = '#0b1430'; g.beginPath(); back(g); g.fill();
            const roof = poly([P(near, -0.47), P(far, -0.47), P(far, -0.35), P(near, -0.35)]); g.fillStyle = '#101f45'; g.beginPath(); roof(g); g.fill(); A.spray(s, A.edge(roof, 40, [0, -1], 0.9), { color: '#4e78a0', grain: 0.5, box: full }); A.spray(s, A.edge(roof, 24, [0, 1], 0.9), { color: '#b06f28', grain: 0.5, box: full });
            for (const [h, e, c] of [[-0.44, 0.006, '#ffe6ad'], [-0.42, 0.005, '#e6ab41'], [-0.4, 0.004, '#b87a2c']]) { g.fillStyle = c; g.beginPath(); q(near, h, far, h + e)(g); g.fill(); }
            for (let i = 7; i >= 0; i--) { const h = -0.02 - i * 0.034; g.fillStyle = mix('#0a1230', '#1a2a56', i / 7); g.beginPath(); q(near, h - 0.02, far, h + 0.05)(g); g.fill();
                for (let d = near; d < far; d *= 1 + 0.035 + 0.03 * R()) { const [x, y] = P(d, h - 0.018), w = 13 / d * (0.8 + 0.4 * R()), t = R(); g.globalAlpha = 0.55 + 0.4 * t; g.fillStyle = mix('#7a4d28', '#ffe2a6', t); g.beginPath(); g.moveTo(x - w * 1.3, y); g.quadraticCurveTo(x, y - w * 0.9, x + w * 1.3, y); g.quadraticCurveTo(x, y + w * 0.3, x - w * 1.3, y); g.fill(); g.fillStyle = '#16203f'; g.beginPath(); g.ellipse(x, y - w * 0.3, w * 0.7, w * 0.75, 0, Math.PI, 0); g.fill(); } g.globalAlpha = 1; }
            A.spray(s, (p) => { p.fillStyle = '#000'; p.globalAlpha = 0.4; p.beginPath(); back(p); p.fill(); }, { color: '#0c1a3e', grain: 0.6, box: full });
            const w = q(near, 0.02, far, 0.075); g.fillStyle = '#0d1a3d'; g.beginPath(); w(g); g.fill(); A.spray(s, A.edge(w, 22, [0, -1], 0.9), { color: '#2c5680', grain: 0.45, box: full }); for (const [h, e, c] of [[0.02, 0.007, '#ffe2a0'], [0.034, 0.004, '#c78a37'], [0.05, 0.003, '#7d5426']]) { g.fillStyle = c; g.beginPath(); q(near, h, far, h + e)(g); g.fill(); }
            for (let d = 1.15; d < far; d *= 1.2) { const [x, y] = P(d, -0.5), r = 11 / d; A.spray(s, A.pool(x, y, r * 7, { a0: 0.8, p: 1.3 }), { color: '#f0c470', grain: 0.4, box: [x - r * 8, y - r * 8, r * 16, r * 16] }); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        }
        // the sand that lies under everything, for what the furrows do not cover
        g.fillStyle = '#c99a5c'; g.fillRect(-48, 400, 1696, 600);
    });
    function straight(g, env, f, o = {}) { show(g, avenue(env)); g.save(); g.translate(800, 332); g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(1400, 118); g.lineTo(1400, 800); g.lineTo(-1400, 800); g.lineTo(-1400, 118); g.closePath(); g.clip(); show(g, furrows(env)); rush(g, f, o.a ?? 1); g.restore(); }
    const FLANK = D.HARE.parts.filter((p) => /^(body|hind)$/.test(p.n));
    Film.add('B03', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), u = sh.u, tr = Math.sin(t * 61) * 2.4 + Math.sin(t * 37) * 2, K = 5.7;
        g.save(); Motion.cam(g, env, 800, 450, 1.1 + 0.05 * u, 0.075 + 0.01 * Math.sin(b));
        g.save(); g.translate(-190 - 40 * u, 60); g.save(); g.translate(800, 330); g.scale(1.42, 1.42); g.translate(-800, -330); straight(g, env, b * 0.4); g.restore(); fan(g, env, 800, 300, -b * 0.06, 0.35);
        // they gain a length on every beat
        const run = [[4, 0.62, 1.3, -250, 0.55], [3, 0.72, 1.6, -30, 0.3], [2, 0.95, 2.1, -330, 0.72], [1, 1.1, 2.9, -120, 0]].map(([n, k0, k1, X, lag]) => { const q = (Math.floor(b) + smooth(0, 0.6, fract(b))) / 4, k = 1 / lerp(1 / k0, 1 / k1, q); return { n, k, lag, x: 800 + X * k * 0.9, y: 332 + 190 * k }; });
        for (const p of run) { shade(g, p.x, p.y, 70 * p.k, 0.7); const st = fract(b + p.lag); puff(g, env, p.n, p.x, p.y - 40 * p.k * st, (130 + 130 * st) * p.k, 0.6 * (1 - st)); const [sy, rise] = tuck(b, p.lag, 0.38, 0.6, p.k); Cast.put(g, front(p.n, b, p.lag), p.x, p.y - rise, p.k, { sy }); burst(g, 'b03' + p.n, p.x, p.y, st * 0.39, { n: 90, a0: 0.35, a1: 2.8, v: 300 * p.k, g: 900 * p.k, size: 0.6 * p.k }); }
        g.restore();
        const hx = lerp(1010, 930, u) + 26 * hit(b, 2, 4), hy = 330 + tr, rot = -0.16 + 0.008 * Math.sin(t * 43);
        g.save(); g.translate(hx - 60, hy + 880); g.scale(3.4, 3.1); g.transform(1, 0, -0.003 * tr, 1, 0, 0); blit(g, Store.get(`b1-armbig-${Math.round(env.k * 1000)}`, () => D.metal(Cast.air, D.ARM, env.k * 2.6, { red: 0.1, upright: 1 }).c), D.ARM.box); g.restore();
        D.slip(g, hx, hy, rot, [[-640, -96, 900, 5, 0.6], [-610, 190, 1200, 7, 0.45], [-600, 60, 700, 3, 0.5]], t * 3);
        g.save(); g.translate(hx, hy); g.rotate(rot); g.scale(K, K); g.translate(-122, -50); blit(g, harePlate(env, 5.2), D.HARE.box);
        // the flank is a bent mirror: they are drawn out along the body and leaned with it, dark as what the belly mirrors, and the
        // lights of the chrome are laid again over them, so that they are in the metal and not on it
        g.save(); g.beginPath(); for (const p of FLANK) Galga.closed(g, p.p); g.clip();
        for (const p of [...run].sort((x, y) => x.k - y.k)) {
            // [where along the body, the height at which its heads come]: the second one is in the thigh, the others in the belly
            const [c, top] = { 1: [119, 48], 2: [76, 55], 3: [138, 53], 4: [150, 57] }[p.n], k = Math.min(0.112, 0.05 + 0.024 * p.k);
            g.save(); g.translate(c, top + 186 * k); g.transform(2.1, -0.12, 0.35, 1, 0, 0); g.globalAlpha = 0.8; Cast.put(g, front(p.n, b, p.lag), 0, 0, k, { mul: ['#8a6a58', 0.7] }); g.restore();
        }
        g.save(); g.globalCompositeOperation = 'lighten'; g.globalAlpha = 0.42; blit(g, harePlate(env, 5.2), D.HARE.box); g.restore();
        g.restore(); g.restore();
        D.glint(g, hx - 40, hy - 78, 150 * (0.6 + 0.4 * Math.sin(t * 23)), 1, 0.12); D.glint(g, hx + 470, hy - 160, 90 * pulse(b, 4), 0.9, 0.2);
        air(g, s, 'b03', 16, { a: 0.5, speed: 6000 }); g.restore(); paper(g, env);
    });

    // ---- B05, B06 · passing them -------------------------------------------------------------------------
    // back → front: the wall of light · the disc's glow · 4 · 3 (or 2) · she · sand and air lines · paper
    const HEAD3 = [84, -6, 356, 206];
    Film.add('B05', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), u = sh.u, K = 5.2;
        g.save(); Motion.cam(g, env, 800, 450, 1.05 + 0.03 * pulse(b, 6), -0.11);
        g.save(); g.translate(0, -30); g.scale(1, 1.1); runWall(g, wall(env, 'night', NIGHTWALL), s * 5200); g.restore();
        lit(g, () => { const G = g.createRadialGradient(980 - 200 * u, 330, 0, 980 - 200 * u, 330, 520); G.addColorStop(0, 'rgba(230,160,60,.75)'); G.addColorStop(1, 'rgba(120,60,20,0)'); g.fillStyle = G; g.fillRect(-200, -200, 2000, 1300); });
        air(g, s, 'b05', 26, { a: 0.7 });
        // 4 is passed on the first beat, 3 on the third
        const me = lerp(150, 430, smooth(0, 4, b)) + 30 * Math.sin(b * 1.7), x4 = me + lerp(470, -900, smooth(-0.35, 2.1, b)), x3 = me + lerp(820, -620, smooth(0.9, 4.1, b));
        for (const [n, x, y, k, lag] of [[4, x4, 985, 4.1, 0.55], [3, x3, 1090, 4.5, 0.3]]) Cast.put(g, rival(n, t, 3.4, { lag, o: { crop: HEAD3 } }), x, y, k, { tint: ['#0c1a3e', n === 4 ? 0.28 : 0.14] });
        Cast.put(g, her(t, 5.2, { o: { crop: HEAD3 } }), me, 1250, K);
        grit(g, s, 'b05', 60, { y0: 500, y1: 950 }); air(g, s, 'b05b', 7, { a: 0.8, speed: 8200, k: 2, y0: 100 });
        g.restore(); flash(g, 0.3 * hit(b, 1, 9) + 0.3 * hit(b, 3, 9)); paper(g, env);
    });
    const FACE6 = [120, -10, 320, 178], FACE2 = [120, -10, 320, 262];
    Film.add('B06', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), K = 8.6, go = lerp(-250, -120, smooth(0, 1.8, b)) + 330 * out(1.9, 3, b) + 12 * Math.sin(b * 5);
        g.save(); Motion.cam(g, env, 800, 450, 1.06 + 0.04 * hit(b, 2, 3), 0.09); g.translate(4 * Math.sin(t * 71), 5 * Math.sin(t * 57));
        g.save(); g.translate(0, -160); g.scale(1, 1.45); runWall(g, wall(env, 'ember', EMBERWALL), s * 7600); g.restore(); air(g, s, 'b06', 22, { a: 0.6, speed: 7000 });
        // heads anchored on their own place in the frame (the neck's rise and fall stays)
        const bob = (lag) => [20 * Math.sin((b + lag) * TAU), 26 * Math.cos((b + lag) * TAU)], [ax, ay] = bob(0.45), [cx, cy] = bob(0);
        byNose(g, rival(2, t, 6.4, { lag: 0.45, o: { crop: FACE2 } }), 1290 - go * 0.5 + ax, 330 + ay, 7.6, { tint: ['#0c1a3e', 0.08] });
        byNose(g, her(t, 8.6, { o: { crop: FACE6 } }), 1120 + go + cx, 650 + cy, K);
        grit(g, s, 'b06', 50, { y0: 100, y1: 950, size: 1.8, speed: 4200 }); air(g, s, 'b06b', 6, { a: 0.8, speed: 9000, k: 3 });
        g.restore(); flash(g, 0.45 * hit(b, 2, 8)); paper(g, env);
    });

    // ---- hats ------------------------------------------------------------------------------------------
    // Brims only: four shapes, three felts. (0, 0) is the middle of the brim.
    const BRIM = [[-60, -5], [-44, -12], [-20, -15], [0, -16], [22, -15], [44, -12], [60, -6], [50, 4], [26, 10], [0, 12], [-26, 10], [-50, 5]];
    const SHAPES = {
        fedora: [[-33, -6], [-35, -26], [-31, -44], [-20, -51], [-8, -47], [0, -43], [10, -48], [22, -52], [32, -45], [35, -26], [33, -6], [0, 2]],
        boater: [[-34, -6], [-34, -34], [-32, -38, 1], [0, -42], [32, -38, 1], [34, -34], [34, -6], [0, 2]],
        topper: [[-30, -6], [-31, -30], [-35, -72, 1], [0, -77], [35, -72, 1], [31, -30], [30, -6], [0, 2]],
        cloche: [[-40, 0], [-40, -22], [-30, -44], [-12, -54], [8, -55], [28, -46], [40, -24], [42, 0], [0, 6]],
    };
    const FELTS = [['fedora', '#6e5138', '#1c1420'], ['fedora', '#2b3a63', '#0b1024'], ['boater', '#ead9ae', '#c8161d'], ['fedora', '#8d8f94', '#22263a'], ['topper', '#2a2c3e', '#b87a2c'], ['cloche', '#b98a57', '#3a2030'], ['cloche', '#4f7c86', '#e6ab41'], ['boater', '#efe3c4', '#1d3a68'], ['fedora', '#b7a078', '#4a2a1c']];
    const hatOf = (i) => { const [sh, felt, band] = FELTS[((i % 9) + 9) % 9]; return Cast.dog('deco', once('hat' + (i % 9), () => ({ name: 'hat' + (i % 9), box: [-66, -84, 132, 104], at: [0, 0], cell: 0.8, parts: [{ n: 'crown', mat: felt, flat: 0.15, p: SHAPES[sh], bumps: sh === 'fedora' ? [[0, -46, 9, 9, 0, -2.4]] : [] }, { n: 'band', mat: band, flat: 0.3, p: sh === 'cloche' ? [[-41, -4], [-41, -14], [0, -8], [42, -14], [43, -3], [0, 5]] : [[-34, -5], [-35, -18], [0, -12], [35, -18], [34, -5], [0, 3]] }, ...(sh === 'cloche' ? [] : [{ n: 'brim', mat: felt, flat: 0.25, p: sh === 'fedora' ? BRIM : BRIM.map(([x, y]) => [x * 0.92, y * 0.72]), bumps: [[0, 4, 50, 4, 0, -2]] }])] })), { k: 1.3 }); };
    // A wall of them in perspective towards (vx, vy): rows by slope; `jump(row, i)` lifts each one, `gone(row, i)` takes it off.
    // z: how far along the run (1010 / z units from the far point). `T`: how far the camera has gone; a hat that is left behind comes in again ahead.
    const CROWD = once('crowd', () => { const R = Motion.rng('b1-crowd'), L = []; for (let r = 7; r >= 0; r--) for (let i = 0; i < 36; i++) L.push({ r, z: 0.44 + (i + 0.7 * R()) * 0.075, felt: (R() * 9) | 0, tilt: (R() - 0.5) * 0.24, lag: R() * 0.22, j: 0.5 + 0.9 * R(), size: 0.9 + 0.25 * R(), fly: R() }); return L; });
    function crowd(g, vx, vy, b, o = {}) {
        const L = CROWD.map((p) => ({ ...p, d: 1010 / (0.44 + (p.z - 0.44 + (o.T ?? 0)) % 2.7) })).sort((p, q) => q.r - p.r || p.d - q.d);
        for (const p of L) {
            const sl = 0.07 - p.r * 0.062, x = vx + p.d, y0 = vy + p.d * sl, w = p.d * 0.00118 * p.size, jump = Math.max(0, Math.sin(Math.PI * clamp(fract(b - p.lag) / 0.62))) * p.j * (o.power ?? 1), y = y0 - jump * 74 * w;
            if (x < -90 || x > 1900) continue; if (o.gone && p.fly < o.gone) continue;
            Cast.put(g, hatOf(p.felt), x, y, w, { rot: p.tilt * (1 + jump * 1.4), mul: p.r > 5 ? ['#3c3a62', 0.88] : p.r > 2 ? ['#8a7484', 0.72] : ['#d9b98a', 0.5] });
        }
    }
    const THROWN = once('thrown', () => { const R = Motion.rng('b1-thrown'); return Array.from({ length: 34 }, () => ({ x: 120 + 1500 * R(), y: 330 + 170 * R(), v: 640 + 620 * R(), dx: (R() - 0.5) * 420, t: R() * 0.35, felt: (R() * 9) | 0, spin: (R() - 0.5) * 12, k: 0.8 + 1.1 * R() ** 2 })).map((p) => (p.k > 1.35 ? { ...p, dx: p.dx * 0.4, x: p.x < 860 ? p.x * 0.62 - 40 : 1500 + (p.x - 860) * 0.2 } : p)).sort((a, c) => a.k - c.k); });
    function thrown(g, u, near, T = 0) { const m = 1 / (1 + 0.8 * T); for (const p of THROWN) { const q = u - p.t; if (q < 0 || (p.k > 1.35) !== near) continue; const x = p.x + p.dx * q, y = p.y - p.v * q + 520 * q * q; if (y > 1000) continue; Cast.put(g, hatOf(p.felt), FV[0] + (x - FV[0]) * m, FV[1] + (y - FV[1]) * m, p.k * m, { rot: 0.95 * Math.sin(p.spin * q * 0.55) + p.dx * 0.0007, sy: 0.84 + 0.16 * Math.cos(p.spin * q * 1.3) }); } }

    // ---- B09 · the finish --------------------------------------------------------------------------------
    // back → front: night, beams · hats, eight rows · flashes · thrown hats (far) · the wall and its rail · sand, its lines · the white line ·
    // the pylon with its sun · dogs far to near · sand · thrown hats (near) · the great flash · paper
    const FV = [-60, 336];
    const homePlate = (env) => plate('home', env, (A, s, box) => {
        const g = s.g, P = (d, sl) => [FV[0] + d, FV[1] + d * sl], band = (a, b2, d0 = 20, d1 = 2000) => poly([P(d0, a), P(d1, a), P(d1, b2), P(d0, b2)]);
        // sand below, with its lanes running to the same point
        A.per(s, [-48, 300, 1696, 648], (x, y, o, ix, iy) => { const d = Math.max(6, x - FV[0]), sl = (y - FV[1]) / d; if (sl < 0.13) return 0; const c = (sl - 0.13) / 0.052 + 40, i = Math.floor(c), u = c - i, e = A.dot(ix, iy, 81); let t = lerp(0.86, 0.4, 1 - Math.exp(-u * 2.4)) + 0.1 * (D.hash(i, 5, 9) - 0.5) + (e - 0.5) * 0.26 * smooth(0.05, 0.35, u) * smooth(0.98, 0.5, u); const q = c * 9, f = q - Math.floor(q); t += 0.09 * smooth(0.12, 0.5, 1 / (0.052 * 1000 / d)) * 0 + 0.07 * (f < 0.24 ? 1 - f * 7 : -0.6 + f) * smooth(180, 700, d); t += 0.1 * (noise(x * 0.7, y * 0.9, 31) - 0.5) + (noise(Math.log(d) * 9, i * 7.7, 55) - 0.5) * 0.14; const L = 0.42 + 0.72 * Math.exp(-(((x - 900) / 640) ** 2) - ((y - 690) / 300) ** 2); D.SAND(t * (0.28 + 0.8 * L), o); return 1; }, 7);
        const w = band(0.045, 0.132); g.fillStyle = '#0d1a3d'; g.beginPath(); w(g); g.fill(); A.spray(s, A.edge(w, 30, [0, -1], 0.9), { color: '#2c5680', grain: 0.45, box, cut: w }); A.spray(s, A.edge(w, 26, [0, 1], 0.8), { color: '#060b1e', grain: 0.45, box, cut: w });
        for (const [a, e, c] of [[0.062, 0.006, '#ffe2a0'], [0.074, 0.004, '#c78a37'], [0.084, 0.003, '#7d5426']]) { g.fillStyle = c; g.beginPath(); band(a, a + e)(g); g.fill(); }
        D.tube(A, s, [[...P(30, 0.036), 1], [...P(700, 0.036), 11], [...P(2000, 0.036), 30]]);
    }, [-48, 290, 1696, 658]);
    const standBack = (env) => plate('standback', env, (A, s, box) => { const g = s.g; g.fillStyle = '#0a1434'; g.beginPath(); poly([[FV[0], FV[1]], [1700, FV[1] - 1760 * 0.44], [1700, FV[1] + 1760 * 0.1]])(g); g.fill(); for (let r = 0; r < 8; r++) { const sl = 0.085 - r * 0.062, e = poly([[FV[0], FV[1]], [1700, FV[1] + 1760 * sl], [1700, FV[1] + 1760 * (sl - 0.03)]]); g.fillStyle = r % 2 ? '#16244c' : '#0c1636'; g.beginPath(); e(g); g.fill(); A.spray(s, A.edge(e, 14, [0, -1], 0.6), { color: '#8a5a2c', grain: 0.5, box }); } });
    const pylon = (env) => plate('pylon', env, (A, s, box) => {
        const g = s.g; for (const [w, top, c, e] of [[34, -250, '#101f45', '#5686a8'], [22, -470, '#152a58', '#7fa9c0'], [12, -560, '#1d3a6e', '#a9c4d0']]) { const p = poly([[-w * 0.8, top], [w * 0.8, top], [w, 0], [-w, 0]]); g.fillStyle = c; g.beginPath(); p(g); g.fill(); A.spray(s, A.edge(p, w * 1.1, [1, -0.1], 0.9), { color: e, grain: 0.4, box, cut: p }); A.spray(s, A.edge(p, w * 0.7, [-1, 0], 0.8), { color: '#d08a34', grain: 0.4, box, cut: p }); }
        for (const y of [-250, -470]) { g.fillStyle = '#ffe2a0'; g.fillRect(-34, y - 4, 68, 5); g.fillStyle = '#b87a2c'; g.fillRect(-34, y + 3, 68, 3); }
        // the sun that crowns it
        g.save(); g.translate(0, -640); for (let i = 0; i < 32; i++) { g.save(); g.rotate(i * TAU / 32); g.fillStyle = i % 2 ? '#e6ab41' : '#f8ecd2'; g.beginPath(); poly([[-4.5, -62], [4.5, -62], [i % 2 ? 6 : 9, i % 2 ? -92 : -112], [i % 2 ? -6 : -9, i % 2 ? -92 : -112]])(g); g.fill(); g.restore(); } g.restore();
        D.moon(A, s, { x: 0, y: -640, r: 60 }); D.tube(A, s, Array.from({ length: 41 }, (_, i) => [Math.cos(i / 40 * TAU) * 62, -640 + Math.sin(i / 40 * TAU) * 62, 5]));
    }, [-125, -765, 250, 770]);
    function wallSuns(g, T) { for (let n = 0; n < 9; n++) { const d = 1010 / (0.5 + (n * 0.42 + T) % 3.78); for (let j = 0; j < 7; j++) { const a0 = Math.PI * (j + 0.12) / 7, a1 = Math.PI * (j + 0.88) / 7, c = [FV[0] + d, FV[1] + d * 0.127], r = d * 0.036, q = d * 0.012; poly2(g, [[c[0] - Math.cos(a0) * q, c[1] - Math.sin(a0) * q], [c[0] - Math.cos(a0) * r, c[1] - Math.sin(a0) * r], [c[0] - Math.cos(a1) * r, c[1] - Math.sin(a1) * r], [c[0] - Math.cos(a1) * q, c[1] - Math.sin(a1) * q]], j % 2 ? '#a06b2a' : '#cf993c', 0.9); } } }
    // the ground line at depth z (1 at the finish): where a dog of the race stands and how big she is
    const lane9 = (z, lane = 0) => ({ x: FV[0] + 1010 / z, y: FV[1] + (470 - lane * 120) / z, k: 2.55 * (1 - lane * 0.17) / z });
    const stripe = (g, a = 1) => { const A0 = [1168, 502], B0 = [842, 960], C0 = [928, 960], D0 = [1196, 502]; poly2(g, [A0, D0, C0, B0], '#fff6de', a * 0.95); poly2(g, [[A0[0] - 10, A0[1]], A0, B0, [B0[0] - 34, B0[1]]], '#2b1a22', a * 0.45); };
    Film.add('B09', (g, s, sh, env) => {
        const b = beatOf(sh), HITB = 3, q = b - HITB, won = q >= 0, wow = hit(b, HITB, 1.1), sinceS = q * 60 / 154;
        // T: how far the world has gone by. She comes up to the line, her nose is on it on the beat, and from there the camera goes with her:
        // the line, its pylon, the wall and the hats are left behind her, and the others cross it in their turn.
        const TAU0 = 0.3, T = 0.05 * b + (won ? 0.82 * (q - TAU0 * (1 - Math.exp(-q / TAU0))) : 0), Zl = 0.85 + T, m = 1 / Zl;
        const zHer = won ? 1.115 - 0.12 * (1 - Math.exp(-q / 0.25)) - 0.016 * q : 1.115 - q * 0.545;
        g.save(); Motion.cam(g, env, 800 + 40 * smooth(0, 8, b), 450 - 10 * wow, 1.06 + 0.05 * hit(b, HITB, 2) + 0.03 * smooth(3, 8, b), -0.045); g.translate(8 * wow * Math.sin(b * 43), 8 * wow * Math.cos(b * 39));
        show(g, skyPlate(env), 0, -60); fan(g, env, FV[0], FV[1], b * 0.03, 0.8, 1.5); show(g, standBack(env));
        crowd(g, FV[0], FV[1], b, { power: won ? 1.5 : 0.35, gone: won ? 0.2 : 0, T });
        const fl = b * (won ? 1.1 : 0.4); for (let i = 0; i < 16; i++) { const v = fl + i * 0.379, n = Math.floor(v), a = Math.exp(-fract(v) * 8), h = D.hash(i, n, 3), w = D.hash(i, n, 4), d = 300 + 1350 * h; if (a > 0.04) D.glint(g, FV[0] + d, FV[1] - d * 0.34 * w, 50 + d * 0.1, a, 0.3); }
        if (won) thrown(g, sinceS, false, T - 0.15);
        show(g, homePlate(env)); wallSuns(g, T);
        // what lies on the sand: long scratches and scuffs, that go by as the wall does
        for (const p of RUSH) { const z0 = 0.5 + (p.u * 2.4 + Math.abs(p.X) + T) % 2.4, z1 = z0 + p.l * 0.9, d0 = 1010 / z0, d1 = 1010 / z1, sl = 0.16 + Math.abs(p.X) * 0.2; poly2(g, [[FV[0] + d0, FV[1] + d0 * sl], [FV[0] + d0 * 0.9 + d1 * 0.1, FV[1] + (d0 * 0.9 + d1 * 0.1) * sl - p.w * d0 / 900], [FV[0] + d1, FV[1] + d1 * sl], [FV[0] + d0 * 0.9 + d1 * 0.1, FV[1] + (d0 * 0.9 + d1 * 0.1) * sl + p.w * d0 / 900]], p.c, p.a); }
        g.save(); g.translate(FV[0], FV[1]); g.scale(m, m); g.translate(-FV[0], -FV[1]); stripe(g); g.translate(1182, 508); show(g, pylon(env)); g.restore();
        const run = [[4, 1.5, 2.3, 0.55], [3, 0.95, 1.4, 0.3], [2, 0.42, 0.7, 0.72], [1, 0, 0, 0]].map(([n, off, lane, lag]) => ({ n, lag, ...lane9(zHer + off * (1 + (won ? 0.07 * q : 0)), lane) }));
        for (const p of run) {
            const pose = Cast.GALLOP[Math.floor(fract(b + p.lag) * 8 + 1e-6) % 8], S = p.n === 1 ? her(0, 3.3, { pose }) : rival(p.n, 0, 2.2, { pose }), st = fract(b + p.lag);
            Cast.shadow(g, S, p.x, p.y, p.k, { lean: 0.6, lay: -0.14, alpha: 0.6, color: '#170b18' });
            puff(g, env, p.n, p.x - (170 + (won ? 420 : 160) * st) * p.k, p.y - 26 * p.k * st, (120 + 190 * st) * p.k, 0.8 * (1 - st));
            Cast.put(g, S, p.x, p.y, p.k, { rot: 0.035 }); burst(g, 'b09' + p.n, p.x - 150 * p.k, p.y, fract(b + p.lag + 0.25) * 0.39, { n: 200, drift: won ? 700 * p.k : 500, v: 330 * p.k, g: 700 * p.k, size: 0.45 * p.k });
        }
        if (won) thrown(g, sinceS, true, T - 0.15);
        g.restore(); flash(g, 0.32 * hit(b, HITB, 9) + 0.2 * hit(b, 5, 9)); paper(g, env);
    });

    // ---- B10 · the photo finish -----------------------------------------------------------------------------
    // Two prints slapped down on the beat. In each, back → front: the streaks a slit camera makes · 2 · she · the wire of the line · the
    // print's white margin. Over the second, a red pencil rings her nose.
    const print = (g, env, w, h, fn, tint) => { g.save(); g.shadowColor = 'rgba(2,4,14,.7)'; g.shadowBlur = 40 * env.k; g.shadowOffsetY = 18 * env.k; g.fillStyle = '#f6ecd4'; g.fillRect(-w / 2 - 34, -h / 2 - 34, w + 68, h + 68); g.restore(); g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); fn(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); };
    Film.add('B10', (g, s, sh, env) => {
        const b = beatOf(sh), k2 = b >= 2, slap = (at) => 1 + 0.22 * (1 - out(at, at + 0.28, b));
        g.save(); Motion.cam(g, env, 800, 450, 1.03 + 0.02 * b / 4, 0); g.save(); g.scale(1, 1.05); runWall(g, wall(env, 'night', NIGHTWALL), 300 + s * 260, -20); g.restore(); fan(g, env, 800, 470, b * 0.08, 0.75, 1.15);
        const pic = (K, nx, gy, pose, pose2, gap, crop, crop2, k) => {   // nx: where her nose is; the wire goes through it
            g.save(); g.translate(-800, -470); runWall(g, wall(env, 'grey', GREYWALL), 520, -20); g.restore();
            byNose(g, rival(2, 0, k, { pose: pose2, o: { crop: crop2 } }), nx - gap * K, gy - 34 * K, K * 0.94); byNose(g, her(0, k, { pose, o: { crop } }), nx, gy, K);
        };
        const wire = (x, h) => { g.fillStyle = '#0a0f26'; g.fillRect(x - 4.5, -h, 9, 2 * h); g.fillStyle = '#fff6de'; g.fillRect(x - 1.6, -h, 3.2, 2 * h); };
        if (b < 2.3) { g.save(); g.translate(780, 452); g.rotate(-0.045); g.scale(slap(0), slap(0)); print(g, env, 1180, 640, () => { pic(3.0, 318, -70, 'flight', 'reach', 46, undefined, undefined, 3); wire(320, 400); }, '#d8d2c0'); g.restore(); }
        if (k2) { g.save(); g.translate(830, 462); g.rotate(0.05); g.scale(slap(2), slap(2)); print(g, env, 1120, 660, () => { pic(8.4, 216, 60, 'flight', 'reach', 30, FACE6, FACE6, 8.6); wire(220, 400); }, '#e6d2b4');
            const q = smooth(2.9, 3.55, b); if (q > 0) { g.strokeStyle = '#d3141c'; g.lineCap = 'round'; for (const [w, a, o] of [[13, 0.85, 0], [6, 0.6, 5]]) { g.lineWidth = w; g.globalAlpha = a; g.beginPath(); for (let i = 0; i <= 60 * q; i++) { const h = -2.2 + i / 60 * 6.9, r = 1 + 0.05 * Math.sin(h * 2 + 1) + i * 0.0012; const x = 190 + Math.cos(h) * 168 * r + o, y = 56 + Math.sin(h) * 128 * r + o * 0.6; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1; }
            g.restore(); }
        g.restore(); flash(g, hit(b, 0, 6) + hit(b, 2, 6)); paper(g, env);
    });

    // ---- B16 · thrown out like shots ----------------------------------------------------------------------
    // Side on. Back → front: night, white disc, stand · sand in straight furrows · then lane by lane, 4 to 1: the box behind her gate, she
    // or the rival, the gate, the sand it throws · air lines · paper
    const fieldPlate = (env) => plate('field', env, (A, s, box) => {
        const g = s.g, HZ = 352; D.sky(A, s, { horizon: HZ, disc: { x: 1120, y: 250, r: 230 } });
        const cut = (q) => q.arc(1120, 262, 196, 0, 7), mb = [920, 60, 400, 400]; g.fillStyle = '#d9dcd2'; g.beginPath(); cut(g); g.fill(); A.spray(s, A.pool(1190, 170, 260, { p: 0.9 }), { color: '#fffaf0', cut, box: mb, grain: 0.35 }); A.spray(s, A.fade(0, 440, 0, 160, 1, 0), { color: '#5f86a8', cut, box: mb, grain: 0.5 });
        g.fillStyle = '#0b1430'; g.fillRect(-48, 268, 1696, 90); const R = Motion.rng('field'); for (let r = 4; r >= 0; r--) { g.fillStyle = mix('#0a1230', '#1a2a56', r / 4); g.fillRect(-48, 282 + (4 - r) * 13, 1696, 14); for (let x = -40; x < 1660; x += 13 + 8 * R()) { const t = R(), y = 282 + (4 - r) * 13; g.globalAlpha = 0.4 + 0.5 * t; g.fillStyle = mix('#7a4d28', '#ffe2a6', t); g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y - 6, x + 9, y); g.quadraticCurveTo(x, y + 2, x - 9, y); g.fill(); g.fillStyle = '#16203f'; g.beginPath(); g.ellipse(x, y - 2, 5, 5.4, 0, Math.PI, 0); g.fill(); } } g.globalAlpha = 1;
        g.fillStyle = '#0d1a3d'; g.fillRect(-48, 344, 1696, 34); for (const [y, h, c] of [[347, 5, '#ffe2a0'], [356, 3, '#c78a37'], [363, 2, '#7d5426']]) { g.fillStyle = c; g.fillRect(-48, y, 1696, h); }
        A.per(s, [-48, 376, 1696, 572], (x, y, o, ix, iy) => { const z = 200 / (y - 330), c = z / 0.34 + 20, i = Math.floor(c), u = 1 - (c - i), e = A.dot(ix, iy, 81), dz = z * z / 200 / A.k; let t = lerp(0.86, 0.4, 1 - Math.exp(-u * 2.5)) + 0.1 * (D.hash(i, 5, 9) - 0.5) + (e - 0.5) * 0.26 * smooth(0.05, 0.35, u) * smooth(0.98, 0.5, u); const f = fract(z / 0.045), vis = 1 - smooth(0.12, 0.4, dz / 0.045); t += 0.09 * vis * (f < 0.24 ? 1 - f * 7 : -0.6 + f) + 0.1 * (noise(x * 0.6, y, 31) - 0.5) + (noise(x * 0.004 / z, i * 7.7, 55) - 0.5) * 0.2; const L = 0.4 + 0.72 * Math.exp(-(((x - 980) / 760) ** 2) - ((y - 640) / 300) ** 2); D.SAND(t * (0.26 + 0.82 * L), o); return 1; }, 7);
    });
    // one box from the side: its long wall runs out of the frame at the left; (0, 0) is the foot of its gate
    const sidePlate = (env, n) => plate('side' + n, env, (A, s, box) => {
        const g = s.g, w = poly([[-760, -26], [-760, -236], [-10, -236], [0, -226], [0, 0], [-760, 0]]), top = poly([[-760, -262], [30, -262], [0, -236], [-760, -236]]);
        g.fillStyle = '#101f45'; g.beginPath(); w(g); g.fill(); A.spray(s, A.edge(w, 70, [0, -1], 0.95), { color: '#4e7ea6', grain: 0.5, box, cut: w }); A.spray(s, A.fade(0, 0, 0, -120, 0.85, 0), { color: '#a86a2a', grain: 0.55, box, cut: w }); A.spray(s, A.fade(-600, 0, -160, 0, 0.8, 0), { color: '#070d22', grain: 0.5, box, cut: w });
        g.fillStyle = '#8fb0c4'; g.beginPath(); top(g); g.fill(); A.spray(s, A.fade(-420, 0, 40, 0, 0.95, 0), { color: '#1d3a68', grain: 0.5, box, cut: top });
        for (const [y, h, c] of [[-206, 5, '#ffe2a0'], [-196, 3, '#c78a37'], [-187, 2, '#7d5426'], [-22, 4, '#e6ab41']]) { g.fillStyle = c; g.fillRect(-760, y, 752, h); }
        for (let x = -700; x < -40; x += 34) { g.fillStyle = 'rgba(5,9,26,.55)'; g.fillRect(x, -60, 20, 7); g.fillStyle = 'rgba(160,190,210,.5)'; g.fillRect(x, -53, 20, 1.6); }
        enamel(A, s, -120, -122, 44, n); D.tube(A, s, [[-6, 4, 11], [-6, -262, 11]]); D.tube(A, s, [[34, 14, 11], [34, -276, 11]]); D.tube(A, s, [[-14, -262, 7], [42, -276, 7]]);
    }, [-764, -300, 830, 322], n);
    const gateSide = (env) => plate('gateside', env, (A, s) => { for (let i = 0; i < 5; i++) { const u = i / 4; D.tube(A, s, [[-2 + 34 * u, 2 + 11 * u, 3.4], [-2 + 34 * u, -250 - 12 * u, 3.4]]); } for (const y of [-6, -126, -246]) D.tube(A, s, [[-4, y, 4], [36, y - (y < -200 ? 13 : y < -50 ? 2 : -10), 4]]); }, [-14, -276, 60, 300]);
    const LANES = [{ n: 4, y: 452, k: 1.0, gx: 760, at: 2.5, lag: 0.55 }, { n: 3, y: 540, k: 1.3, gx: 676, at: 2, lag: 0.3 }, { n: 2, y: 662, k: 1.7, gx: 576, at: 1.5, lag: 0.72 }, { n: 1, y: 838, k: 2.35, gx: 452, at: 1, lag: 0 }];
    Film.add('B16', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), kick = hit(b, 0, 4) + LANES.reduce((q, l) => q + 0.8 * hit(b, l.at, 5), 0);
        g.save(); Motion.cam(g, env, 800 + 26 * smooth(0.8, 4, b), 450, 1.06 + 0.012 * kick, 0.05); g.translate(5 * kick * Math.sin(b * 41), 7 * kick * Math.cos(b * 37));
        show(g, fieldPlate(env)); beams(g, env, t);
        for (const L of LANES) {
            const { n, y, k, gx, at, lag } = L, down = b < 0.16 ? 1 - b / 0.16 : 0, up = clamp((b - at) / 0.16), lift = -Math.max(down, up) * 300, q = Math.max(0, b - at), go = q * 610 * (1 + 0.16 * q), sp = 1 + (n === 1 ? 0.12 : 0);
            g.save(); g.translate(gx, y); g.scale(k, k); show(g, sidePlate(env, n)); g.restore();
            const pose = q <= 0 ? 'crouch' : q < 0.3 ? 'launch' : Cast.GALLOP[Math.floor(fract(q * 1.05 + 0.45) * 8 + 1e-6) % 8], S = n === 1 ? her(0, 2.6, { pose }) : rival(n, 0, 2, { pose });
            const x = gx + (q <= 0 ? -200 : -170) * k + go * k * 0.72 * sp;
            if (x < 2100) {
                Cast.shadow(g, S, x, y + 4 * k, k, { lean: 0.6, lay: -0.13, alpha: 0.6, color: '#170b18' });
                g.save(); if (q < 0.5) { g.beginPath(); g.rect(gx - 4 * k + (q > 0 ? 0 : 2000), y - 400 * k, 3000, 700 * k); g.clip(); } Cast.put(g, S, x, y, k, { rot: q > 0 && q < 0.5 ? -0.06 : 0, ...(n > 1 ? { tint: ['#0c1a3e', 0.06 * n] } : {}) }); g.restore();
                if (q > 0) { for (let j = 0; j < 5; j++) { const yy = y - (34 + j * 34) * k, l = clamp(q * 3) * (300 + 160 * ((j * 7) % 3)) * k, a = 0.75 * Math.exp(-q * 0.9), G = g.createLinearGradient(x - 60 * k, 0, x - 60 * k - l, 0); G.addColorStop(0, 'rgba(255,244,214,0)'); G.addColorStop(0.18, `rgba(255,244,214,${a})`); G.addColorStop(1, 'rgba(255,244,214,0)'); g.save(); g.beginPath(); g.rect(gx + 30 * k, 0, 3000, 1000); g.clip(); g.fillStyle = G; g.beginPath(); g.moveTo(x - 60 * k, yy); g.lineTo(x - 60 * k - l * 0.2, yy - 2.6 * k); g.lineTo(x - 60 * k - l, yy); g.lineTo(x - 60 * k - l * 0.2, yy + 2.6 * k); g.fill(); g.restore(); } }
            }
            g.save(); g.translate(gx, y + lift * k); g.scale(k, k); for (let i = 0; i < 4; i++) { const m = (up > 0 && up < 1) || down > 0; g.globalAlpha = m ? 0.34 : i ? 0 : up >= 1 ? 0 : 1; if (g.globalAlpha > 0) show(g, gateSide(env), 0, m ? i * 24 : 0); } g.restore();
            const lb = (b) * 60 / 154; if (b < 1) { burst(g, 'b16d' + n, gx + 20 * k, y + 6 * k, lb, { n: 90, a0: 0.3, a1: 2.8, v: 230 * k, g: 900 * k, size: 0.5 * k }); puff(g, env, n, gx + 20 * k, y - 20 * k, (90 + 200 * lb * 2) * k, 0.8 * (1 - b)); }
            if (q > 0) { const u = q * 60 / 154; burst(g, 'b16' + n, gx + 90 * k, y + 4 * k, u, { n: 300, a0: 1.9, a1: 3.1, v: 520 * k, g: 900 * k, size: 0.62 * k }); for (let j = 0; j < 3; j++) puff(g, env, n + j, gx + (60 + 90 * j + 120 * u) * k, y - (30 + 50 * u) * k, (110 + 260 * u) * k, 0.9 * (1 - q * 0.75)); if (q > 0.4) burst(g, 'b16r' + n, x - 150 * k, y, fract(q * 1.05 + 0.6) * 0.39, { n: 140, drift: 700 * k, v: 420 * k, g: 900 * k, size: 0.5 * k }); }
        }
        air(g, s, 'b16', 8, { a: 0.4 * smooth(1, 1.4, b) }); g.restore(); flash(g, 0.55 * hit(b, 0, 9)); paper(g, env);
    });

    // ---- B25 · beside her feet -----------------------------------------------------------------------------
    // back → front: the wall of light, low · sand that streams · shadows · her legs · sand in sheets · grains on the lens · paper
    const LEGS = [0, 40, 430, 212];
    Film.add('B25', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), u = sh.u, K = 5.6, X = lerp(420, 1130, smooth(0.1, 3.6, b)), Y = 740;
        g.save(); Motion.cam(g, env, 800, 450, 1.07, -0.05); g.translate(0, 9 * pulse(b, 8));
        g.save(); g.translate(0, -430); g.scale(1, 1.06); runWall(g, wall(env, 'night', NIGHTWALL), s * 6400); g.restore();
        lit(g, () => { const G = g.createRadialGradient(1080 - 260 * u, 420, 0, 1080 - 260 * u, 420, 460); G.addColorStop(0, 'rgba(244,184,84,.95)'); G.addColorStop(0.45, 'rgba(214,130,44,.55)'); G.addColorStop(1, 'rgba(120,60,20,0)'); g.fillStyle = G; g.fillRect(-200, -200, 2000, 720); });
        g.save(); g.beginPath(); g.rect(-300, 506, 2300, 700); g.clip(); g.translate(0, 0); g.save(); g.translate(0, 506 - 376 * 1.15); g.scale(1.15, 1.15); g.drawImage(fieldPlate(env).c, 0, Math.round((376 + 48) * env.k), Math.round(1696 * env.k), Math.round(570 * env.k), -120, 376, 1696, 570); g.restore();
        for (const p of RUSH) { const d = 0.12 + 0.88 * p.u, y = 506 + 400 * d ** 1.7, v = 5200 * d, S = 2600, x = 2000 - ((p.X * 1000 + 5000 + s * v) % S), l = (260 + 900 * p.l) * (0.4 + d); poly2(g, [[x, y], [x + l * 0.3, y - p.w * d * 1.4], [x + l, y], [x + l * 0.3, y + p.w * d * 1.4]], p.c, 0.35 + p.a * 0.6); }
        g.restore();
        const S = her(t, 5, { o: { crop: LEGS, muzzle: 0 } });
        Cast.shadow(g, her(t, 1.4, {}), X, Y + 10, K, { lean: 0.7, lay: -0.09, alpha: 0.7, color: '#170b18', blur: 3 });
        Cast.put(g, S, X, Y, K);
        // forefeet land on the beat, hind feet push just before the next: sand flies back from each
        for (let n = -1; n <= 4; n++) for (const [off, dx, pw, sd] of [[0.02, 760, 0.7, 'f'], [0.14, 900, 0.8, 'g'], [0.66, -60, 1, 'h'], [0.8, -260, 1.25, 'k']]) { const q = (b - n - off) * 60 / 154; if (q < 0 || q > 0.9) continue; const x = X + dx * 0.98 - 2300 * q * 0.35, y = Y + 16; puff(g, env, n + 5, x - 900 * q, y - 90 * q, (150 + 900 * q) * pw, 0.9 * (1 - q * 2.2)); burst(g, 'b25' + sd + (n & 1), x + 700 * q * 0.3, y, q, { n: 420, a0: 1.5, a1: 3.05, v: 1150 * pw, g: 2200, drift: 900, size: 0.8 * pw }); }
        // and on the lens
        const LENS = once('lens', () => { const R = Motion.rng('b1-lens'); return Array.from({ length: 70 }, () => ({ a: -2.7 + 2.2 * R(), v: 0.5 + R(), t: (R() * 3) | 0, w: R(), r: 2 + 7 * R() ** 3, c: (R() * 5) | 0 })); });
        for (const p of LENS) { const q = b - 0.8 - p.t - p.w * 0.35; if (q < 0 || q > 0.7) continue; const f = q / 0.7, x = 330 + Math.cos(p.a) * p.v * 1700 * f + 500 * f, y = 760 + Math.sin(p.a) * p.v * 1300 * f + 500 * f * f, r = p.r * (0.3 + 2.4 * f); const c = TONES[p.c], an = Math.atan2(Math.sin(p.a) * p.v * 1300 + 1000 * f, Math.cos(p.a) * p.v * 1700 + 500); g.save(); g.translate(x, y); g.rotate(an); g.scale(3.2, 1); const G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, rgba(c, 0.95)); G.addColorStop(0.65, rgba(c, 0.85)); G.addColorStop(1, rgba(c, 0)); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); }
        air(g, s, 'b25', 6, { y0: 480, a: 0.4, speed: 9000, k: 2 }); g.restore(); paper(g, env);
    });

    // ---- B28 · out of the box behind her head ---------------------------------------------------------------
    // back → front: the straight (sky, disc, stands, sand) · the hare on its rail · the others · she, from behind · the box's frame and walls ·
    // the gate · her head and shoulders, near · light between the bars · paper
    const BACKHEAD = () => ({
        name: 'backHead', box: [-130, -50, 260, 330], at: [0, 0], cell: 0.8, mats: { inner: '#c08a78' },
        parts: [
            { n: 'neck', p: [[-24, 44], [0, 36], [24, 44], [29, 68], [35, 90], [44, 108], [58, 122], [32, 132], [0, 136], [-32, 132], [-58, 122], [-44, 108], [-35, 90], [-29, 68]], flat: 0.12, soft: [[0, 44, 16]], bumps: [[-14, 92, 4, 30, 0.2, 3], [14, 92, 4, 30, -0.2, 3], [0, 96, 3.4, 30, 0, -2.6]] },
            { n: 'jacket', mat: JK[1], p: [[0, 104], [30, 108], [60, 122], [86, 148], [102, 184], [110, 226], [110, 300], [-110, 300], [-110, 226], [-102, 184], [-86, 148], [-60, 122], [-30, 108]], flat: 0.1, bumps: [[-50, 168, 20, 46, 0.3, 5], [50, 168, 20, 46, -0.3, 5], [0, 200, 6, 70, 0, -4]] },
            // small ears, half up and folded over at the tip
            { n: 'earL', mat: 'cap', p: [[-8, 6], [-14, -5], [-23, -15], [-33, -21], [-43, -20], [-50, -12], [-53, -1], [-49, 5], [-44, 0], [-39, 1], [-35, 11], [-28, 22], [-16, 26]], flat: 0.25, soft: [[-16, 16, 13]], bumps: [[-28, -4, 7, 15, -0.7, 3.4], [-47, -8, 4, 9, 0.3, 2.6]] },
            { n: 'earR', mat: 'cap', p: [[8, 6], [15, -6], [25, -17], [35, -24], [45, -24], [52, -17], [56, -6], [53, 1], [47, -4], [41, -2], [36, 10], [28, 22], [16, 26]], flat: 0.25, soft: [[16, 16, 13]], bumps: [[30, -6, 7, 16, 0.7, 3.4], [50, -11, 4, 9, -0.3, 2.6]] },
            { n: 'skull', p: [[0, -6], [11, -4], [20, 4], [26, 18], [28, 34], [26, 50], [19, 64], [9, 73], [0, 75], [-9, 73], [-19, 64], [-26, 50], [-28, 34], [-26, 18], [-20, 4], [-11, -4]], flat: 0.05, soft: [[0, 66, 18]], cap: [[[-46, -14], [-6, -14], [-4, 14], [-7, 38], [-16, 56], [-24, 70], [-46, 66]], [[46, -14], [6, -14], [4, 14], [7, 38], [16, 56], [24, 70], [46, 66]]], bumps: [[0, 20, 3.4, 26, 0, 3.4], [-15, 44, 8, 16, 0.2, 2], [15, 44, 8, 16, -0.2, 2]] },
        ],
        marks: [{ line: [[-28, 44], [-18, 54], [0, 58], [18, 54], [28, 44]], w: 4.6, c: '#2a120e', belly: 0.2 }, { line: [[-27, 42.4], [-18, 52.2], [0, 56], [18, 52.2], [27, 42.4]], w: 1.1, c: '#a8653a', a: 0.9, belly: 0.3 }, { fill: [[-4.4, 54], [4.4, 54], [4.4, 61], [-4.4, 61]], c: 'gold' }, { line: [[-62, 125], [-34, 111], [0, 106], [34, 111], [62, 125]], w: 3, c: 'cream', belly: 0.2 }],
    });
    // the mouth of the box from inside: walls, ceiling and floor in perspective round an opening of 640 × 560 (its middle at 0, 0)
    const mouthPlate = (env) => plate('mouth', env, (A, s, box) => {
        const g = s.g, o = [[-320, -300], [320, -300], [320, 260], [-320, 260]], q = 2.55, O = o.map(([x, y]) => [x * q, y * q]); g.fillStyle = '#060a18'; g.fillRect(...box);
        [[0, 1, '#0d1838', '#3f6d95'], [1, 2, '#101d44', '#8a5a2c'], [2, 3, '#1a1420', '#c78a37'], [3, 0, '#0b1430', '#8a5a2c']].forEach(([a, b, c, e], i) => { const f = poly([o[a], o[b], O[b], O[a]]); g.fillStyle = c; g.beginPath(); f(g); g.fill(); const M = [(o[a][0] + o[b][0]) / 2, (o[a][1] + o[b][1]) / 2], N = [M[0] * 1.75, M[1] * 1.75]; A.spray(s, (p) => { const G = p.createLinearGradient(M[0], M[1], N[0], N[1]); G.addColorStop(0, 'rgba(0,0,0,.85)'); G.addColorStop(0.35, 'rgba(0,0,0,.35)'); G.addColorStop(1, 'rgba(0,0,0,0)'); p.fillStyle = G; p.fillRect(...box); }, { color: e, grain: 0.55, cut: f, box: [box[0], box[1], box[2], box[3]] });
            for (let j = 1; j < 5; j++) { const u = 1 + 0.16 * j * (1 + j * 0.24), P = (k) => [o[k][0] * u, o[k][1] * u]; g.strokeStyle = 'rgba(4,7,18,.7)'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); g.strokeStyle = 'rgba(150,180,200,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(P(a)[0] * 1.006, P(a)[1] * 1.006); g.lineTo(P(b)[0] * 1.006, P(b)[1] * 1.006); g.stroke(); } });
        g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(-320, -300, 640, 560); g.restore();
        for (const x of [-330, 330]) D.tube(A, s, [[x, -316, 14], [x, 272, 14]]); D.tube(A, s, [[-344, -312, 14], [344, -312, 14]]);
    }, [-860, -800, 1720, 1500]);
    const bigGate = (env) => plate('biggate', env, (A, s) => { for (let i = 0; i < 7; i++) { const x = -270 + i * 90; D.tube(A, s, [[x, -300, 10], [x, 262, 10]]); } for (const y of [-290, -20, 252]) D.tube(A, s, [[-322, y, 12], [322, y, 12]]); }, [-330, -310, 660, 590]);
    // gathered in the air, seen from behind: the hocks out and drawn up, the feet under her, the forepaws folded between them (made from away3)
    const away2t = (o) => { const d = Galga.D.away3(o), side = (x) => (x < 0 ? -1 : 1), hind = (n) => (q) => { const i = n === 'hindL' ? -1 : 1, v = q[1]; return v < 128 ? [q[0] + i * 2 * smooth(100, 128, v), v, ...q.slice(2)] : [q[0] + i * (2 + 3.5 * Math.sin(Math.PI * clamp((v - 128) / 62)) - 6 * smooth(160, 198, v)), 128 + (v - 128) * 0.74, ...q.slice(2)]; }, fore = (q) => (q[1] < 116 ? q : [q[0] - side(q[0]) * 3 * smooth(150, 200, q[1]), 116 + (q[1] - 116) * 0.66, ...q.slice(2)]);
        const f = (n) => (/^hind/.test(n) ? hind(n) : /^fore/.test(n) ? fore : (q) => q); return { ...d, name: 'away2t', parts: d.parts.map((p) => ({ ...p, p: p.p.map(f(p.n)), ...(p.bumps ? { bumps: p.bumps.map(f(p.n)) } : {}), ...(p.soft ? { soft: p.soft.map(f(p.n)) } : {}) })), marks: d.marks.map((m) => (m.fill ? { ...m, fill: m.fill.map(fore) } : m.dot ? { ...m, dot: fore(m.dot) } : m.line ? { ...m, line: m.line.map(fore) } : m)) }; };
    const away = (n, b, lag, k = 2.2) => { const u = fract(b + lag), p = u < 0.42 ? 'away1' : u < 0.78 ? 'away3' : 'away2'; const o = { jacket: JK[n], coat: { 2: 'black', 3: 'brindle', 4: 'blue' }[n] }; return p === 'away3' ? Cast.dog('deco', once('away2t' + n, () => away2t(o)), { k }) : Cast.dog('deco', p, { k, pose: o }); };
    Film.add('B28', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), G0 = 2, q = Math.max(0, b - G0), up = clamp((b - G0) / 0.17), run = smooth(0, 0.9, q), bank = 0.10 * smooth(1.4, 4.6, q);
        g.save(); Motion.cam(g, env, 800, 450, 1.08 + 0.1 * (1 - run) + 0.03 * hit(b, G0, 3) + (q > 0 ? 0.012 * pulse(b, 5) : 0), -bank + 0.012 * Math.sin(b * 1.7)); const kick = hit(b, G0, 2.4); g.translate(10 * kick * Math.sin(b * 41), 12 * kick * Math.cos(b * 37));
        g.save(); g.translate(-60 * smooth(1.5, 6, q), 0); straight(g, env, -(q * 0.3 + 0.05 * q * q)); fan(g, env, 800, 296, b * 0.04, 0.4 + 0.5 * kick);
        if (q > 0) for (let i = 0; i < 9; i++) { const v = q + i * 0.391, n = Math.floor(v), a = Math.exp(-fract(v) * 7), m = D.hash(i, n, 71) < 0.5 ? -1 : 1, d = 1.15 + 2.6 * D.hash(i, n, 72); if (a > 0.05) D.glint(g, 800 + m * 1000 / d, 330 - (40 + 230 * D.hash(i, n, 73)) / d, 70 / d + 20, a, 0.3); }
        // the rail of the hare, along the right of the run, and the hare: it goes by on beat 1 and leads from then on
        const RX = 1.02, rp = (d) => [800 + RX * 420 / d, 332 + 196 / d, 1 / d], hd = b < 1 ? 0.42 : lerp(0.42, 1.06, out(1, 2.5, b)) + 0.16 * smooth(3, 8, b);
        g.save(); for (let i = 0; i < 34; i++) { const d = 0.3 * 1.13 ** (i + 1 - fract(-q * 1.4 + 100)); const [x, y, k] = rp(d); if (x > 1750) continue; g.fillStyle = '#0a1024'; g.fillRect(x - 5 * k, y - 34 * k, 10 * k, 40 * k); g.fillStyle = '#b9c6cc'; g.fillRect(x - 2 * k, y - 34 * k, 3.4 * k, 40 * k); }
        for (const [w, c, dy] of [[13, '#070b18', 0], [10, '#8fb0c4', -1], [4.5, '#fffaf0', -3], [3, '#c58a3c', 3.4]]) { const a = rp(0.26), z = rp(12); poly2(g, [[a[0], a[1] + (-34 + dy - w / 2) * a[2]], [z[0], z[1] - 34 * z[2]], [a[0], a[1] + (-34 + dy + w / 2) * a[2]]], c); } g.restore();
        if (b > 0.7) { const [x, y, k] = rp(hd), S = Cast.dog('deco', 'hareSide', { k: 1.2 }); g.save(); D.slip(g, x - 20 * k, y - 170 * k, -0.2, [[0, 0, 300 * k, 4, 0.5 * (1 - run)]], t); Cast.put(g, S, x, y - 26 * k, 0.95 * k, { sx: 0.8 }); D.glint(g, x, y - 300 * k, 60 * k * (0.6 + 0.4 * Math.sin(t * 23)), 1, 0.12); g.restore(); }
        // the rivals, then she
        const SW = 0.2, L = [[4, 1.95, 2.3, 335, 0.55], [3, 1.5, 1.75, -380, 0.3], [2, 1.75, 1.95, -175, 0.72], [1, 2.6, 2.35, 20, 0]];
        if (q > 0) for (const [n, k0, k1, X, lag] of L) { if (n === 1 && q < SW) continue; const k = (lerp(k0, k1, n === 1 ? smooth(0, 5, q) : clamp((Math.floor(q) + smooth(0, 0.55, fract(q))) / 6)) + (n === 1 ? 0.7 * (1 - out(SW, 1.5, q)) : 0)) * (n === 1 ? 1 : 1 - 0.12 * smooth(1, 5, q)), x = 800 + X * k * 0.95 + (n === 1 ? 24 * Math.sin(b) : 0), y = 332 + 200 * k, st = fract(b + lag); shade(g, x, y, 66 * k, 0.7); puff(g, env, n, x, y - 20 * k - 60 * st * k, (120 + 200 * st) * k, 0.75 * (1 - st)); const [sy, rise] = tuck(b, lag, 0.78, 1, k); Cast.put(g, away(n, b, lag), x, y - rise, k, { sy }); burst(g, 'b28' + n, x, y, st * 0.39, { n: 120, a0: 0.6, a1: 2.5, v: 330 * k, g: 800 * k, size: 0.6 * k }); }
        g.restore();
        // the box: we are inside it until the gate flies up, then its walls go past us
        const W = 1 + 3.2 * inn(0, 1.25, q) * 1.9, gone = q > 1.5;
        if (!gone) {
            g.save(); g.translate(800, 440); g.scale(W, W);
            if (up < 1) { const n = up > 0 ? 4 : 1; for (let i = 0; i < n; i++) { g.globalAlpha = up > 0 ? 0.36 : 1; show(g, bigGate(env), 0, -up * 620 + (up > 0 ? i * 46 : 0)); } g.globalAlpha = 1; }
            show(g, mouthPlate(env)); g.fillStyle = '#060a18'; for (const r of [[-3000, -3000, 2142, 6000], [858, -3000, 2142, 6000], [-900, -3000, 1800, 2202], [-900, 698, 1800, 2202]]) g.fillRect(...r);
            // light through the bars, swept by the hare
            fan(g, env, 0, -110, b * 0.03, 0.5 * (1 - up) + 0.3 * hit(b, 1, 3), 0.95); g.restore();
            // she breathes, sinks on the third half of the second beat, and goes
            const sink = smooth(1.35, 1.9, b), Kh = 2.95 * (1 - 0.34 * inn(0, 0.5, q)), hy = 366 + 5 * Math.sin(b * 2.4) + 120 * sink - 260 * out(0, 0.5, q), a = q < SW ? 1 : 0;
            if (a > 0) Cast.put(g, Cast.dog('deco', once('backhead', BACKHEAD), { k: 3.4 }), 800 + 10 * Math.sin(b * 1.1) + 46 * smooth(0.7, 1.4, b) * (1 - sink), hy, Kh, { alpha: a, rot: 0.05 * smooth(0.7, 1.4, b) * (1 - sink), sy: 1 - 0.05 * sink });
        }
        air(g, s, 'b28', 0); g.restore(); flash(g, 0.8 * hit(b, G0, 5) * (b >= G0 ? 1 : 0)); paper(g, env);
    });

    // ---- B35 · last over the line ------------------------------------------------------------------------------
    // back → front: night, stand, sand (the side view) · the white line, the pylon · dust of the others · she · the rail's step · the shoes, who
    // walk out, one pair after another · paper
    // The walk of the cast (six drawings, 500 units of ground) with a drawing between each two: twelve, STEP / 2 of ground each
    const STEP = 500 / 6, walkStep = (n) => { const a = 'walkShoe' + ((n >> 1) + 1); if (!(n & 1)) return Cast.dog('deco', a, { k: 3.2 }); return Cast.dog('deco', once('walk' + n, () => { const A = Galga.D[a](), B = Galga.D['walkShoe' + (((n >> 1) + 1) % 6 + 1)](), mid = (p, q) => p.map((v, i) => (typeof v === 'number' && typeof q?.[i] === 'number' ? (v + q[i]) / 2 : v)), line = (p, q) => (q && p.length === q.length ? p.map((v, i) => mid(v, q[i])) : p);
        return { ...A, name: 'walkMid' + n, parts: A.parts.map((P, i) => { const Q = B.parts[i]; return { ...P, p: line(P.p, Q.p), ...(P.bumps && Q.bumps ? { bumps: line(P.bumps, Q.bumps) } : {}) }; }), marks: A.marks.length === B.marks.length ? A.marks.map((M, i) => { const N = B.marks[i]; return M.line && N.line ? { ...M, line: line(M.line, N.line) } : M.dot && N.dot ? { ...M, dot: mid(M.dot, N.dot) } : M.fill && N.fill ? { ...M, fill: line(M.fill, N.fill) } : M; }) : [] }; }), { k: 3.2 }); };
    Film.add('B35', (g, s, sh, env) => {
        const t = sh.t, b = beatOf(sh), u = sh.u;
        g.save(); Motion.cam(g, env, 800 + 20 * u, 450, 1.05 + 0.03 * u, 0.025);
        g.save(); g.translate(800, 380); g.scale(1.16, 1.16); g.translate(-890 - 30 * u, -440); show(g, fieldPlate(env)); g.restore();
        poly2(g, [[950, 395], [972, 395], [1058, 800], [1002, 800]], '#fff6de', 0.92); poly2(g, [[943, 395], [950, 395], [1002, 800], [984, 800]], '#2b1a22', 0.5);
        g.save(); g.translate(962, 404); g.scale(0.62, 0.62); show(g, pylon(env)); g.restore();
        // the others went by already: their dust, and the last of them leaving
        const x3 = 1210 + 900 * b * 0.5; if (x3 < 2000) Cast.put(g, rival(2, t, 1.6, { lag: 0.3 }), x3, 610, 1.25, { tint: ['#4c5570', 0.3] });
        for (let i = 0; i < 6; i++) puff(g, env, i, 420 + i * 210 + 60 * u, 590 - 22 * (i % 3) - 30 * u, 330 + 60 * u, 0.55 * (1 - 0.5 * u));
        // half a stride a beat: heavy; over the line on the fourth beat, and there she stops
        const x = lerp(110, 905, smooth(-0.8, 4.9, b)), done = b > 4.5, S = done ? Cast.dog('deco', 'pant', { number: 1, muzzle: 1, k: 1.8 }) : her(t, 1.8, { per: 0.5, o: { head: { gape: 0.9 } } });
        Cast.shadow(g, S, x, 676, 1.62, { lean: 0.5, lay: -0.14, alpha: 0.6, color: '#170b18' }); Cast.put(g, S, x, 676, 1.62, { sy: done ? 1 + 0.014 * Math.sin(b * TAU) : 1, rot: done ? 0 : 0.03, tint: ['#4c5570', 0.12] });
        const st = fract(b * 0.5 + 0.3); puff(g, env, 1, x - 250, 670 - 20 * st, 150 + 160 * st, 0.6 * (1 - st));
        // the step they stand on
        const G = g.createLinearGradient(0, 792, 0, 960); G.addColorStop(0, '#2a3f6a'); G.addColorStop(0.12, '#16244c'); G.addColorStop(1, '#070d22'); g.fillStyle = G; g.fillRect(-100, 792, 1800, 260); for (const [y, h, c] of [[790, 6, '#ffe2a0'], [800, 3, '#c78a37'], [880, 2, '#7d5426']]) { g.fillStyle = c; g.fillRect(-100, y, 1800, h); }
        // three pairs with their backs to her. On a beat each, they go: no turn, real steps, out by the side they look to.
        const K = 3.5, Yf = 850, near = { mul: ['#8088a8', 0.35] }, far = { mul: ['#5a6288', 0.6] };
        for (const [heel, dir, at] of [[1130, 1, 1], [236, -1, 3.5]]) {
            // `heel`: the heel of the hind shoe. The first drawing of the walk that serves: this foot planted, the other just off the ground beside it
            const n = b < at ? -1 : Math.floor((b - at) * 6 + 1e-6), hip = heel + dir * K * (57 + Math.max(0, n) * STEP / 2);
            if (n < 0) for (const [o, y] of [[58, 0], [0, 6]]) { const X = heel + dir * (o + 54) * K; shade(g, X, Yf + 2, 230, 0.6); Cast.put(g, Cast.dog('deco', 'shoeOxford', { k: 3.5 }), X, Yf - (o ? 6 : 0), K, { flip: dir < 0, ...(o ? far : near) }); }
            else if (hip > -900 && hip < 2500) for (const [ph, o] of [[10, far], [4, near]]) { shade(g, hip, Yf + 4, 300, 0.4); Cast.put(g, walkStep((ph + n) % 12), hip, Yf - (o === far ? 6 : 0), K, { flip: dir < 0, ...o }); }
        }
        // the heels, on the second beat: each shoe planted for a beat while the leg leans over it, then a step
        { const q = Math.max(0, b - 2), L = 330, S1 = Cast.dog('deco', 'shoeHeel', { k: 3.5 }), hx = 560 - L * q; for (const i of [1, 0]) { const v = q + (i ? 0.5 : 0) + 0.0, c = Math.floor((v + 1) / 2), f = clamp(v - (2 * c - 1)), sw = v >= 1 ? fract((v - 1) / 2) * 2 : 1.5, going = q > 0 && sw < 1, n = v < 1 ? 0 : Math.floor((v - 1) / 2) + (going ? smooth(0, 1, sw) : 1), x = 640 - i * 190 - n * 2 * L; const lean = clamp((x - 40 - hx) / 1100, -0.27, 0.27), lift = going ? 34 * Math.sin(Math.PI * sw) : 0; if (x < -500) continue; shade(g, x, Yf + 4, 230, 0.6); Cast.put(g, S1, x, Yf - (i ? 8 : 0) - lift, K, { flip: true, rot: q > 0 ? -lean : 0, ...(i ? far : near) }); } }
        g.restore(); g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.4; g.fillStyle = '#808080'; g.fillRect(0, 0, 1600, 900); g.restore(); paper(g, env);
    });

    // ---- B41, B42 · the hit, and the spark ----------------------------------------------------------------------
    // One place for both, taller than the frame: the hare hangs at (1040, 330); its arm stands on the rail at y = 1090; under the rail the
    // motor, its cables, and on the ground (y = 2120) the puddle of the orange drink.
    const HK = 2.6, HUB = [1040, 330], ARMAT = [1040 + 10 * HK, 330 + 276 * HK];
    // The hare breaking under her: a V, bent at the middle of its back (PIV), the rump up on one side, the shoulders and the head up on the
    // other. The head keeps its profile, only its nose is dented; the ears are thrown up, long, one of them bent half way; the forelegs drop. a: 0 whole … 1 broken
    const PIV = [112, 44], BENT = [-40, -125, 330, 300], about = ([x, y], [cx, cy], t) => { const c = Math.cos(t), q = Math.sin(t); return [cx + (x - cx) * c - (y - cy) * q, cy + (x - cx) * q + (y - cy) * c]; };
    const bendAt = (x, a) => lerp(0.5, -0.5, smooth(90, 136, x)) * a, bendP = (p, a) => about(p, PIV, bendAt(p[0], a));
    const bentHare = (a) => {
        const go = (n) => (p) => {   // [x, y, how much it has turned]
            let q = [p[0], p[1]], t = 0; const spin = (c, r) => { q = about(q, c, r); t += r; };
            if (n === 'ear') spin([140, 8], 1.05 * a * smooth(150, 128, p[0])); if (/^ear/.test(n)) spin([189, 29], (n === 'ear' ? 1.84 : 2.3) * a);
            if (/^fore/.test(n)) spin([163, 57], (n === 'fore' ? 0.8 : 1.1) * a * clamp((p[0] - 156) / 26));
            if (n === 'head' && p[0] > 210) { const D = { 212: [213, 30.5], 222: [217, 40], 228.4: [226, 40.5], 228: [227.5, 48] }[p[0]]; if (D) q = [lerp(p[0], D[0], a), lerp(p[1], D[1], a)]; }
            const w = /^ear|head/.test(n) ? -0.5 * a : bendAt(q[0], a); return [...about(q, PIV, w), t + w];
        };
        return { box: BENT, feet: [], cell: 0.8, parts: D.HARE.parts.map((p) => { const f = go(p.n); return { ...p, p: p.p.map((q) => [...f(q).slice(0, 2), ...q.slice(2)]), soft: p.soft?.map((o) => [...f(o).slice(0, 2), o[2]]), bumps: [...(p.bumps ?? []).map((o) => { const [x, y, t] = f(o); return [x, y, o[2], o[3], o[4] + t, o[5]]; }), ...(p.n === 'body' ? [[107, 36, 3.4, 15, 0.5, -6], [113, 40, 3, 17, 0, 5], [119, 38, 3.4, 15, -0.5, -6], [127, 44, 3, 13, -0.6, 3.4]].map((o) => { const [x, y] = f(o); return [x, y, o[2], o[3], o[4] * a, o[5] * a]; }) : [])] }; }) };
    };
    // in chrome, with its jet eye and its mouth, and the seams that opened at the fold
    const bentC = (env, a) => Store.get(`b1-bent10-${a}-${Math.round(env.k * 1000)}-${VER}`, () => {
        const r = D.metal(Cast.air, bentHare(a), env.k * HK * 1.25, { sweep: 0.9, red: 0 }), b = r.b, g = r.c.getContext('2d'), H = (x, y) => about([x, y], PIV, -0.5 * a); g.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s); g.lineCap = 'round';
        const e = H(200.5, 35.6), l = H(201.7, 34.5); g.fillStyle = '#05070f'; g.beginPath(); g.ellipse(e[0], e[1], 4.2, 3.1, 0.35 - 0.36 * a, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(l[0], l[1], 1, 0, 7); g.fill();
        g.strokeStyle = '#0a0d1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(...H(221, 47)); g.quadraticCurveTo(...H(213, 48.6), ...H(206, 46.2)); g.stroke();
        // the crack at the fold, and the crease of the dented nose
        const line = (L, w) => { for (const [c, d, k] of [['#05070f', 0, 1], ['#fff3d2', 0.9, 0.45]]) { g.strokeStyle = c; g.lineWidth = w * k; g.lineJoin = 'miter'; g.beginPath(); L.forEach((q, i) => (i ? g.lineTo(q[0] + d, q[1]) : g.moveTo(q[0] + d, q[1]))); g.stroke(); } };
        line([[112, 30], [114.5, 38], [110, 46], [114, 54], [111, 62]], 1.3 * a); line([[110, 46], [104, 49], [100, 47.5]], 0.8 * a); line([H(210, 29.5), H(212.5, 35), H(209, 40)], 0.8 * a);
        return r.c;
    });
    const STUMP = { box: [-150, -170, 260, 200], feet: [], cell: 1, parts: [{ n: 'blade', p: [[-74, -4], [-58, -26], [-44, -56], [-36, -92], [-33, -122], [-32, -146, 1], [-23, -128, 1], [-17, -152, 1], [-9, -132, 1], [-3, -140, 1], [-2, -94], [2, -60], [8, -30], [16, -7], [-24, -2]], flat: 0.1 }, D.ARM.parts[1]] };
    const TOPARM = { box: [-60, -290, 110, 120], feet: [], cell: 1, parts: [{ n: 'blade', p: [[-22, -178, 1], [-15, -210], [0, -246], [14, -272], [26, -280], [34, -270], [30, -246], [15, -210], [9, -184, 1], [3, -200, 1], [-4, -180, 1], [-12, -196, 1]], flat: 0.1 }] };
    const part = (env, name, d, k = HK) => Store.get(`b1-${name}-${Math.round(env.k * 1000)}-${VER}`, () => D.metal(Cast.air, d, env.k * k, { red: 0.1, upright: 0.6 }).c);
    const SHARDS = [[[-20, -8], [-4, -15], [16, -10], [24, 2, 1], [8, 6], [-10, 12, 1], [-22, 4, 1]], [[-14, -14, 1], [2, -10], [14, -2, 1], [6, 12], [-6, 16, 1], [-10, 2]], [[-26, -3, 1], [-6, -7], [18, -6], [28, 0, 1], [10, 5], [-12, 5]], [[-9, -9], [6, -12, 1], [12, 4], [2, 12, 1], [-11, 6]]].map((p) => ({ box: [-32, -20, 64, 40], feet: [], cell: 0.6, parts: [{ n: 'shard', p, flat: 0.25 }] }));
    // everything that flies: pieces of wire cage and of chrome. d: way out, v: speed, spin, tumble
    const PIECES = once('pieces', () => { const R = Motion.rng('b1-pieces'), L = []; for (let i = 0; i < 46; i++) { const wire = i < 24, a = -Math.PI * (0.06 + 0.98 * R()) + (R() < 0.2 ? Math.PI * R() : 0); L.push({ wire, a, v: 0.5 + 0.8 * R(), r: R() * TAU, spin: (R() - 0.5) * 9, tum: 2 + 5 * R(), k: wire ? 1.5 + 2 * R() : 0.8 + 2.2 * R() ** 2, s: i % 4, l: 26 + 40 * R(), bow: 6 + 18 * R(), z: R(), x: (R() - 0.5) * 120, y: (R() - 0.5) * 90 }); } return L.sort((p, q) => p.k - q.k); });
    // q: seconds of the pieces' own time. They fly out fast, are held by the air, and then hang and sink.
    function pieces(g, env, q, near, wires) {
        for (const p of PIECES) { if ((p.k > 2) !== near || (wires && !p.wire)) continue; const r = 560 * p.v * (1 - Math.exp(-q * 5.2)) + 60 * p.v * q, x = (p.wire ? 1210 : 1000) + p.x + Math.cos(p.a) * r * (p.wire ? 1 : 1.35), y = (p.wire ? 190 : 440) + p.y + Math.sin(p.a) * r * 0.62 + 26 * q * q * (0.5 + p.z), rot = p.r + p.spin * (0.32 * (1 - Math.exp(-q * 4)) + 0.085 * q), tu = Math.cos(p.r + p.tum * (0.4 * (1 - Math.exp(-q * 4)) + 0.13 * q)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(p.k, p.k * (p.wire ? 1 : 0.25 + 0.75 * Math.abs(tu)));
            if (p.wire) { const n = 9, pt = Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return [u * p.l / 2, p.bow * (1 - u * u) * tu * 0.6 + (i === n ? 3 * tu : 0)]; }), l = [Math.cos(-1.05 - rot), Math.sin(-1.05 - rot)]; D.wire(g, pt, 1.7, l); }
            else { const c = part(env, 'shard' + p.s, SHARDS[p.s], 2.2); g.drawImage(c, -32, -20, 64, 40); if (Math.abs(tu) > 0.94) D.glint(g, 4, -4, 34, (Math.abs(tu) - 0.94) * 16, 0.2); }
            g.restore(); }
    }
    const SPARKS = once('sparks', () => { const R = Motion.rng('b1-sparks'); return Array.from({ length: 70 }, () => ({ a: -Math.PI * (R() * 1.3 - 0.15), v: 500 + 1500 * R(), l: 0.25 + 0.6 * R(), w: 1 + 3 * R() })); });
    function sparks(g, x, y, q, n = 70, k = 1) { g.lineCap = 'round'; for (const p of SPARKS.slice(0, n)) { if (q <= 0 || q > p.l) continue; const at = (u) => [x + Math.cos(p.a) * p.v * k * u * (1 - 0.5 * u), y + Math.sin(p.a) * p.v * k * u * (1 - 0.5 * u) + 900 * k * u * u], [a, b] = at(q), [c, d] = at(Math.max(0, q - 0.05)); g.globalAlpha = 1 - (q / p.l) ** 2; for (const [w, col] of [[2.4, '#e08a2c'], [1, '#fff3cf']]) { g.strokeStyle = col; g.lineWidth = p.w * w * k; g.beginPath(); g.moveTo(c, d); g.lineTo(a, b); g.stroke(); } } g.globalAlpha = 1; }
    const deepPlate = (env) => plate('deep', env, (A, s, box) => {
        const g = s.g, W = 1760; const G = g.createLinearGradient(0, -80, 0, 2420); [[0, '#081024'], [0.2, '#13244e'], [0.42, '#1d3a68'], [0.47, '#0c1838'], [1, '#050914']].forEach(([u, c]) => G.addColorStop(u, c)); g.fillStyle = G; g.fillRect(...box);
        const fade = (y0, y1, a0, a1, col, gr, cut) => A.spray(s, (q) => { const F = q.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 12; i++) { const u = i / 12; F.addColorStop(u, `rgba(0,0,0,${lerp(a0, a1, smooth(0, 1, u))})`); } q.fillStyle = F; q.fillRect(box[0], Math.min(y0, y1), box[2], Math.abs(y1 - y0)); }, { color: col, grain: gr, cut });
        fade(1040, 420, 0.7, 0, '#2d5f7c', 0.6);
        // the wall under the rail: enamel, three lines of brass, saddles; its foot in the dark
        g.fillStyle = '#0d1a3d'; g.fillRect(-80, 1150, W, 640); fade(1150, 1330, 0.85, 0, '#3e6b90', 0.5); fade(1790, 1500, 0.9, 0, '#050914', 0.5);
        for (const [y, h, c] of [[1190, 12, '#ffdf9a'], [1214, 8, '#e6ab41'], [1234, 5, '#a86a28']]) { g.fillStyle = c; g.fillRect(-80, y, W, h); }
        for (let x = 40; x < 1700; x += 380) { const p = poly([[x - 30, 1156], [x - 14, 1110], [x + 14, 1110], [x + 30, 1156]]), H = g.createLinearGradient(x - 30, 0, x + 34, 0); [[0, '#070b18'], [0.45, '#b9c6cc'], [0.6, '#fffaf0'], [0.72, '#5b4a44'], [1, '#0a0c1a']].forEach(([u, c]) => H.addColorStop(u, c)); g.fillStyle = H; g.beginPath(); p(g); g.fill(); }
        D.tube(A, s, [[-80, 1100, 34], [1700, 1100, 34]]);
        // pilasters with rising suns, large
        for (const x of [300, 1500]) for (let j = 0; j < 9; j++) { const a0 = Math.PI * (j + 0.1) / 9, a1 = Math.PI * (j + 0.9) / 9, c = [x, 1730]; g.fillStyle = j % 2 ? '#7d5426' : '#b87a2c'; g.globalAlpha = 0.55; g.beginPath(); poly([[c[0] - Math.cos(a0) * 70, c[1] - Math.sin(a0) * 70], [c[0] - Math.cos(a0) * 230, c[1] - Math.sin(a0) * 230], [c[0] - Math.cos(a1) * 230, c[1] - Math.sin(a1) * 230], [c[0] - Math.cos(a1) * 70, c[1] - Math.sin(a1) * 70]])(g); g.fill(); g.globalAlpha = 1; }
        // the ground: wet asphalt, a pool of brass light
        g.fillStyle = '#070d20'; g.fillRect(-80, 1790, W, 700); fade(1790, 1960, 0.8, 0, '#02040c', 0.5); A.spray(s, (q) => { q.save(); q.translate(820, 2130); q.scale(1, 0.24); const F = q.createRadialGradient(0, 0, 0, 0, 0, 900); F.addColorStop(0, 'rgba(0,0,0,.8)'); F.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = F; q.beginPath(); q.arc(0, 0, 900, 0, 7); q.fill(); q.restore(); }, { color: '#2f4a72', grain: 0.7 });
    }, [-80, -80, 1760, 2500]);
    const PUD = [[470, 2120], [520, 2084], [610, 2074], [690, 2052], [800, 2050], [905, 2042], [1010, 2060], [1090, 2064], [1160, 2090], [1172, 2122], [1110, 2150], [1040, 2160], [980, 2190], [870, 2196], [780, 2206], [680, 2192], [590, 2190], [520, 2160]];
    // the motor, the same one the drink ran over in B36 (film/b3.js): chrome shell, brass cap and belt, six slots, a red lamp
    const MOTOR = { name: 'motor', box: [-210, -190, 420, 250], at: [0, 0], cell: 1.1, mats: { shell: '#8fa3b8', deep: '#1b2446' }, parts: [
        { n: 'foot', mat: 'steel', p: [[-180, 30, 1], [170, 30, 1], [186, 50, 1], [-196, 50, 1]], flat: 0.1 }, { n: 'neck', mat: 'deep', p: [[-150, 6, 1], [146, 6, 1], [160, 34, 1], [-168, 34, 1]], flat: 0.1 },
        { n: 'shell', mat: 'chrome', p: [[-176, 12], [-182, -30], [-164, -80], [-124, -118], [-66, -140], [0, -146], [60, -136], [112, -110], [146, -72], [162, -28], [164, 12]], flat: 0.1 },
        { n: 'band', mat: 'gold', p: [[-180, -8, 1], [163, -8, 1], [165, 14, 1], [-178, 14, 1]], flat: 0.2 }, { n: 'cap', mat: 'gold', p: [[-46, -138], [-40, -160], [-16, -172], [14, -172], [38, -160], [44, -136], [0, -132]], flat: 0.1 }],
        marks: [...[0, 1, 2, 3, 4, 5].map((i) => ({ fill: [[-120 + i * 24, -86 + Math.abs(i - 2.5) * 5, 1], [-108 + i * 24, -88 + Math.abs(i - 2.5) * 5, 1], [-112 + i * 24, -26, 1], [-124 + i * 24, -26, 1]], c: '#05060f', a: 0.92 })), ...[0, 1, 2, 3, 4, 5].map((i) => ({ line: [[-107 + i * 24, -86 + Math.abs(i - 2.5) * 5], [-109 + i * 24, -56], [-111 + i * 24, -27]], w: 2, c: 'light', a: 0.8 })), { dot: [92, -58, 17], c: '#0a1024' }, { dot: [92, -58, 13], c: '#c8161d' }, { dot: [88, -62, 4], c: 'light', a: 0.9 }, ...[-160, -90, -20, 50, 120].map((x) => ({ dot: [x, 3, 3.4], c: '#3a2210' }))] };
    const MAT = [1040, 1712, 1.55], onM = (l) => l.map(([x, y]) => [MAT[0] + x * MAT[2], MAT[1] + y * MAT[2]]);
    const RUNS = [onM([[31, -166], [58, -146], [88, -116], [112, -78], [126, -46], [150, -6], [158, 26], [166, 52]]), onM([[-20, -168], [-52, -150], [-96, -132], [-138, -104], [-160, -66], [-172, -22], [-178, 14], [-184, 50]])], FLOOR = [[762, 1786], [742, 1840], [768, 1900], [806, 1960], [812, 2030], [800, 2076]];
    // the drink, along a line: a bright back, a dark foot, and thick places that creep along it
    function runny(g, P, w, t) {
        const L = Galga.open(P, 12), n = L.length, W = (i) => w * (0.86 + 0.15 * Math.sin(i * 0.31 - t * 1.6) + 0.12 * Math.sin(i * 0.13 + 1)), side = (m, k) => L.map((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / d * W(i) * m * k, q[1] + (b[0] - a[0]) / d * W(i) * m * k]; });
        for (const [k, dx, dy, c] of [[1.16, 0, 1.6, '#6a1f08'], [1, 0, 0, '#e8641c'], [0.58, -w * 0.12, -w * 0.2, '#ff9338'], [0.2, -w * 0.2, -w * 0.34, '#ffe0a0']]) { g.save(); g.translate(dx, dy); poly2(g, [...side(-1, k), ...side(1, k).reverse()], c); for (const i of [0, n - 1]) { g.beginPath(); g.arc(L[i][0], L[i][1], W(i) * k, 0, 7); g.fillStyle = c; g.fill(); } g.restore(); }
    }
    const CABLES = [[[1270, 1716], [1336, 1762], [1316, 1840], [1190, 1904], [960, 1946], [640, 1964], [300, 1950], [-120, 1976]], [[1276, 1726], [1356, 1806], [1352, 1912], [1236, 2010], [1080, 2078], [930, 2112], [780, 2132], [600, 2230], [420, 2290], [120, 2310], [-120, 2280]], [[1282, 1734], [1392, 1814], [1500, 1900], [1640, 1950], [1760, 1974]]];
    const cable = (g, pts, wet) => { const L = Galga.open(pts, 14), line = (o) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y + o) : g.moveTo(x, y + o))); g.stroke(); }; g.save(); g.lineCap = 'round'; for (const [w, c, o] of [[40, wet ? 'rgba(60,14,2,.5)' : 'rgba(1,3,10,.6)', 13], [33, '#04050c', 0], [27, '#22283e', 0]]) { g.strokeStyle = c; g.lineWidth = w; line(o); } g.lineCap = 'butt'; g.setLineDash([4, 8]); g.strokeStyle = 'rgba(214,150,60,.62)'; g.lineWidth = 25; line(0); g.setLineDash([]); g.lineCap = 'round'; g.strokeStyle = wet ? 'rgba(255,196,130,.8)' : 'rgba(150,185,220,.65)'; g.lineWidth = 4.5; line(-8); g.restore(); };
    const wet = (env) => plate('wet', env, (A, s, box) => {
        const g = s.g; cable(g, CABLES[0]); cable(g, CABLES[2]);
        const p = (q) => Galga.closed(q, PUD); g.fillStyle = '#5a1c06'; g.save(); g.translate(0, 8); g.beginPath(); p(g); g.fill(); g.restore(); const G = g.createLinearGradient(0, 2040, 0, 2210); G.addColorStop(0, '#a83c08'); G.addColorStop(0.45, '#e8641c'); G.addColorStop(1, '#ffa23c'); g.fillStyle = G; g.beginPath(); p(g); g.fill();
        A.spray(s, (q) => { q.save(); q.translate(720, 2090); q.scale(1, 0.16); const F = q.createRadialGradient(0, 0, 0, 0, 0, 300); F.addColorStop(0, 'rgba(0,0,0,.9)'); F.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = F; q.beginPath(); q.arc(0, 0, 300, 0, 7); q.fill(); q.restore(); }, { color: '#ffd9a0', grain: 0.6, cut: p });
        g.strokeStyle = '#ffe9c4'; g.lineWidth = 5; g.lineCap = 'round'; for (const l of [[[600, 2184], [690, 2186], [780, 2198], [870, 2190]], [[1060, 2150], [1110, 2142], [1150, 2122]], [[516, 2094], [560, 2086], [610, 2082]]]) { g.beginPath(); Galga.open(l, 8).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
        cable(g, CABLES[1], true);
    }, [-80, 1600, 1760, 780]);
    const blitAt = (g, c, box, x, y, k, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.drawImage(c, box[0], box[1], box[2], box[3]); g.restore(); };
    const spikes = (seed, n, r0, r1) => once(`spikes${seed}`, () => { const R = Motion.rng('b1-spikes' + seed), P = []; for (let i = 0; i < n; i++) { const a = (i + 0.3 * R()) / n * TAU; P.push([Math.cos(a) * r0 * (0.8 + 0.4 * R()), Math.sin(a) * r0 * (0.8 + 0.4 * R())], [Math.cos(a + 0.5 / n * TAU) * r1 * (0.55 + 0.75 * R()), Math.sin(a + 0.5 / n * TAU) * r1 * (0.55 + 0.75 * R())]); } return P; });
    const HITAT = [985, 420], above = (g) => { g.fillStyle = '#081024'; g.fillRect(-200, -240, 2000, 170); };   // the night over the plate
    // The blow, held together: where the hare is (its fold, C), how it hangs (r), and where she stands on it. Her near forefoot is in the
    // fold and goes down with it; q: the pieces' time
    const DK = 2.25, PAW = [378, 211], blow = (q) => {
        const z = 1 - Math.exp(-q * 6), C = [1000 + 62 * z + 24 * q, 465 + 65 * z + 20 * q], r = 0.05 * q, F = about([C[0] - 14, C[1] - 54], C, r), rot = 0.28 + 0.1 * z + 0.05 * q, S = slam(), v = about([(S.at[0] - PAW[0]) * DK, (S.at[1] - PAW[1]) * DK], [0, 0], rot);
        return { C, r, S, x: F[0] + v[0], y: F[1] + v[1], rot };
    };
    const inHare = (g, B, fn) => { g.save(); g.translate(...B.C); g.rotate(B.r); g.scale(HK * 1.25, HK * 1.25); g.translate(-PIV[0], -PIV[1]); fn(g); g.restore(); };
    // the broken thing: the stump on its rail, the hare torn off it with a piece of the arm in its belly
    function wreck(g, env, q) {
        blitAt(g, part(env, 'stump', STUMP), STUMP.box, ARMAT[0], ARMAT[1], HK);
        inHare(g, blow(q), (g) => { g.save(); g.translate(114, 64); g.rotate(0.42); g.scale(0.8, 0.8); g.translate(-20, 266); g.drawImage(part(env, 'toparm2', TOPARM), ...TOPARM.box); g.restore(); g.drawImage(bentC(env, 1), ...BENT); });
    }
    // Her collar, and what is left of the lead: a hand's length of leather with its torn end, thrown back by the leap and slowly falling.
    function lead(g, S, x, y, k, rot, q, ink) {
        const P = (u, v) => S.d.face.P([[u, v]])[0], a = P(-26, 30), m = P(6, 69), b = P(44, 54), o = P(-17, 37), fall = 1 - Math.exp(-q * 1.1);
        g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.translate(-S.at[0], -S.at[1]); g.lineJoin = 'round';
        const run = (L, set) => { for (const [c, w, d] of set) { g.strokeStyle = ink ?? c; g.lineWidth = w; g.beginPath(); L.forEach((e, i) => (i ? g.lineTo(e[0] + d * 0.3, e[1] + d) : g.moveTo(e[0] + d * 0.3, e[1] + d))); g.stroke(); } };
        // the line of the lead: its direction turns along it, and falls with time
        const L = [[...o]]; let X = o[0], Y = o[1], t = 0; for (let i = 1; i <= 16; i++) { const u = i / 16; t = -2.5 - 0.95 * fall * u + 0.42 * Math.sin(u * 5.2 - q * 5 + 0.6) * (0.4 + 0.6 * u); X += Math.cos(t) * 5; Y += Math.sin(t) * 5; L.push([X, Y]); }
        g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const Z = [[X, Y]]; let w = t + (i - 2) * 0.16, u = X - Math.sin(t) * (i - 2) * 1.1, v = Y + Math.cos(t) * (i - 2) * 1.1; Z[0] = [u, v]; for (let j = 0; j < 6; j++) { w += (i - 2) * 0.13 + 0.09 * Math.sin(i * 2.3 + q * 4); u += Math.cos(w) * (2 + 0.35 * ((i * 3) % 4)); v += Math.sin(w) * (2 + 0.35 * ((i * 3) % 4)); Z.push([u, v]); } run(Z, [['#1c0a0a', 1.7, 0], [['#c07a44', '#e0a468', '#ffdfae'][i % 3], 1, 0]]); }
        g.lineCap = 'butt'; run(L, [['#14080a', 7, 0], ['#7a3a1c', 5.4, 0], ['#3a150d', 1.8, 1.4], ['#d98a4a', 1, -1.5]]);
        // the band goes round the neck: cut by its outline, under the jaw
        g.save(); for (const p of S.d.parts) { if (/^(tail|fore|hind)/.test(p.n)) continue; g.beginPath(); if (p.n !== 'body') g.rect(-200, -400, 1000, 1000); Galga.closed(g, p.p); g.clip(p.n === 'body' ? 'nonzero' : 'evenodd'); }
        const N = Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], v * v * a[1] + 2 * u * v * m[1] + u * u * b[1]]; }); run(N, [['#14080a', 8, 0], ['#6b3218', 6, 0], ['#d9a066', 1.1, -1.7]]); g.restore();
        g.strokeStyle = ink ?? '#6b3c12'; g.lineWidth = 2.8; g.beginPath(); g.arc(o[0], o[1], 4.2, 0, 7); g.stroke(); if (!ink) { g.strokeStyle = '#ffe2a0'; g.lineWidth = 1.4; g.stroke(); } g.restore();
    }
    // no jacket: at B37 it was taken off her and put on the puppy. `slam`: the landing foreleg of the gallop, and the far one brought down beside it, on the hare's shoulder
    const slam = () => Cast.dog('deco', once('slam', () => {
        const d = Galga.D.strike({ head: { gape: 0.5 } }), P = d.parts.find((p) => p.n === 'foreFar'), top = P.p.reduce((m, q) => (q[0] < m[0] ? q : m)), T = 0.24, go = (q) => about(q, top, T * smooth(10, 60, Math.hypot(q[0] - top[0], q[1] - top[1])));
        const turn = (p) => ({ ...p, p: p.p.map((q) => [...go(q), ...q.slice(2)]), ...(p.bumps ? { bumps: p.bumps.map((q) => [...go(q), q[2], q[3], q[4] + T, q[5]]) } : {}), ...(p.soft ? { soft: p.soft.map((q) => [...go(q), q[2]]) } : {}) });
        return { ...d, name: 'slam', parts: d.parts.map((p) => (p.n === 'foreFar' ? turn(p) : p)), feet: d.feet.map((f) => (f[0] === 'foreFar' ? [f[0], ...go([f[1], f[2]]), f[3] + T, f[4]] : f)) };
    }), { k: 2.6 });
    // B41. back → front: night · fan · star of the blow · stump, hare · she · sparks, pieces · the two drawings of the impact on top
    Film.add('B41', (g, s, sh, env) => {
        const f = Math.floor(s * 24 + 1e-6), H = 2 / 24, q = Math.max(0, s - H), b = beatOf(sh), kick = Math.exp(-q * 6);
        const B = blow(q), she = (o = {}, ink) => { Cast.put(g, B.S, B.x, B.y, DK, { rot: B.rot, ...o }); lead(g, B.S, B.x, B.y, DK, B.rot, q, ink); };
        g.save(); Motion.cam(g, env, 800, 350, 1.05 + 0.08 * kick, -0.03 + 0.02 * kick); g.translate(26 * kick * Math.sin(f * 2.3 + 1), 22 * kick * Math.cos(f * 3.1));
        if (q <= 0) {   // two frames of flight
            above(g); show(g, deepPlate(env)); fan(g, env, ...HITAT, 0.1, 0.8, 1.15);
            g.save(); g.translate(...ARMAT); g.scale(HK, HK); g.drawImage(part(env, 'armwhole', D.ARM), ...D.ARM.box); g.restore();
            g.save(); g.translate(...HUB); g.rotate(-0.1); g.scale(HK * 1.25, HK * 1.25); g.translate(-122, -50); blit(g, harePlate(env, 3.3), D.HARE.box); g.restore();
            const S = Cast.dog('deco', 'flight', { muzzle: 1, k: 2.6 }), x = 290 + 170 * f, y = 420 + 60 * f; for (let i = 4; i >= 0; i--) Cast.put(g, S, x - i * 60, y - i * 26, DK, { rot: 0.3, alpha: i ? 0.16 : 1 }); lead(g, S, x, y, DK, 0.3, 0);
        } else if (f < 5) {   // the impact, printed in two inks
            const red = f === 2 || f === 4, bg = f === 2 ? IVORY : f === 3 ? RED : IVORY; g.fillStyle = bg; g.fillRect(-300, -300, 2300, 1600); g.save(); g.translate(...HITAT); poly2(g, spikes(f, 26, 210, 1300), f === 3 ? '#fff6de' : RED); poly2(g, spikes(f + 7, 18, 120, 560), '#fff6de'); g.restore();
            // all in one ink, each figure with a rim of the paper's colour, so that neither is lost in the other
            const INKC = '#0a1026', rim = f === 3 ? '#fff6de' : bg, a = [0.45, 0.75, 1][f - 2], parts = once('benth' + a, () => bentHare(a)).parts;
            const cutout = (list) => { g.lineJoin = 'round'; for (const st of [1, 0]) for (const p of list) { g.beginPath(); Galga.closed(g, p.p); if (st) { g.strokeStyle = rim; g.lineWidth = 4.4; g.stroke(); } else { g.fillStyle = INKC; g.fill(); } } };
            g.save(); g.translate(...ARMAT); g.scale(HK, HK); cutout(STUMP.parts); g.restore();
            inHare(g, B, (g) => { cutout(parts); for (const n of ['hind', 'ear', 'fore']) { g.beginPath(); Galga.closed(g, parts.find((p) => p.n === n).p); g.strokeStyle = rim; g.lineWidth = 0.9; g.stroke(); } const e = about([200.5, 35.6], PIV, -0.5 * a); g.fillStyle = rim; g.beginPath(); g.arc(e[0], e[1], 3.6, 0, 7); g.fill(); });
            pieces(g, env, q + 0.05, false); if (f < 4) { for (let i = 0; i < 8; i++) Cast.put(g, B.S, B.x + 6 * Math.cos(i * TAU / 8), B.y + 6 * Math.sin(i * TAU / 8), DK, { rot: B.rot, tint: [rim, 1] }); she({ tint: [INKC, 1] }, INKC); } else she(); pieces(g, env, q + 0.05, true, true);
        } else {
            above(g); show(g, deepPlate(env)); fan(g, env, ...HITAT, 0.06 * b, 0.9 * Math.exp(-q * 1.3) + 0.15, 1.2); g.save(); g.translate(...HITAT); g.globalAlpha = Math.exp(-(q - 0.12) * 7); poly2(g, spikes(5, 26, 190, 1000), RED); poly2(g, spikes(9, 18, 110, 470), '#fff6de'); g.restore();
            wreck(g, env, q); pieces(g, env, q, false); she(); D.glint(g, HITAT[0], HITAT[1], 420 * Math.exp(-q * 5), Math.exp(-q * 5), 0.2); sparks(g, HITAT[0] + 60, HITAT[1] + 40, q); sparks(g, ARMAT[0] - 40, ARMAT[1] - 140 * HK, q * 0.8, 40, 0.8); pieces(g, env, q, true);
        }
        g.restore(); paper(g, env);
    });
    // B42. The same place, held; the camera goes down after one spark. back → front: night, rail, wall, ground · the drink on the floor · cables, puddle · the motor and what runs down it ·
    // stump, hare · she, leaving · pieces · the spark and its reflection · blue flame · the orange that rises
    const ORANGE = '#ff8a2a';   // the orange c1's first frame starts from
    const tongue = (g, x, y, w, h, lean, c0, c1, a = 1) => { const G = g.createLinearGradient(0, y, 0, y - h); G.addColorStop(0, c0); G.addColorStop(1, c1); g.save(); g.globalAlpha *= a; g.fillStyle = G; g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * 0.62, y - h * 0.34, x - w * 0.1 + lean * 0.3, y - h * 0.5, x + lean, y - h); g.bezierCurveTo(x + lean * 0.4 + w * 0.2, y - h * 0.62, x + w * 0.66, y - h * 0.36, x + w / 2, y); g.quadraticCurveTo(x, y + w * 0.16, x - w / 2, y); g.fill(); g.restore(); };
    Film.add('B42', (g, s, sh, env) => {
        const T0 = 0.5, T1 = 1.95, q0 = sh.a - Song.at.hit - 2 / 24, q = q0 + s * 0.3, S0 = [ARMAT[0] - 60, ARMAT[1] - 138 * HK], S1 = [742, 2122];
        const u = clamp((s - T0) / (T1 - T0)), e = 0.18 * u + 0.82 * u * u, sx = lerp(S0[0], S1[0], Math.sin(u * Math.PI / 2)), sy = lerp(S0[1], S1[1], e) - 60 * Math.sin(Math.PI * Math.min(1, u * 3)) * (u < 1 / 3 ? 1 : 0);
        const cy = lerp(350, 2010, smooth(0.0, 1, clamp((sy - 560) / (2122 - 560)) ** 0.8 * (s > T0 ? 1 : 0))), zoom = 1.05 + 0.32 * smooth(1.2, 2.3, s), cx = lerp(800, 800, 1) + (sx - 800) * 0.25 * smooth(0.9, 1.9, s);
        g.save(); Motion.cam(g, env, cx, cy, zoom, -0.03 * (1 - smooth(0.6, 1.8, s)));
        above(g); show(g, deepPlate(env));
        if (cy > 700) { shade(g, 1040, 1800, 420, 0.8); runny(g, FLOOR, 17, s); show(g, wet(env)); Cast.put(g, Cast.dog('deco', MOTOR, { k: 2.2 }), ...MAT); runny(g, RUNS[1], 11, s); runny(g, RUNS[0], 12, s + 3); }
        if (cy < 1500) { fan(g, env, ...HITAT, 0.06 * 3 + 0.02 * s, 0.33 * (1 - smooth(0, 1.4, s)), 1.2); wreck(g, env, q); pieces(g, env, q, false); const B = blow(q); Cast.put(g, B.S, B.x, B.y, DK, { rot: B.rot }); lead(g, B.S, B.x, B.y, DK, B.rot, q); }
        if (cy < 1500) pieces(g, env, q, true);
        // the spark: a grain of white iron with a tail that remembers the fall; its light goes over what it passes
        if (s > T0 - 0.12 && s < T1 + 0.05) {
            const born = smooth(T0 - 0.12, T0, s), a = born * (0.85 + 0.15 * Math.sin(s * 60));
            lit(g, () => { const G = g.createRadialGradient(sx, sy, 0, sx, sy, 330); G.addColorStop(0, 'rgba(255,190,96,.75)'); G.addColorStop(0.3, 'rgba(222,120,40,.32)'); G.addColorStop(1, 'rgba(120,50,10,0)'); g.fillStyle = G; g.fillRect(sx - 330, sy - 330, 660, 660); }, 'screen', a);
            const e2 = (v) => { const w = clamp(v), z = 0.18 * w + 0.82 * w * w; return [lerp(S0[0], S1[0], Math.sin(w * Math.PI / 2)), lerp(S0[1], S1[1], z) - 60 * Math.sin(Math.PI * Math.min(1, w * 3)) * (w < 1 / 3 ? 1 : 0)]; };
            for (let i = 9; i > 0; i--) { const [x, y] = e2(u - i * 0.016), [x1, y1] = e2(u - (i - 1) * 0.016); g.strokeStyle = `rgba(255,${190 - i * 9},${110 - i * 9},${0.75 * (1 - i / 10) * born})`; g.lineWidth = 9 * (1 - i / 11); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); }
            g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(sx, sy, 7.5 * born, 0, 7); g.fill(); D.glint(g, sx, sy, 90, a, 0.4 + s);
            const ry = 2 * S1[1] - sy; if (ry < 2210) lit(g, () => { g.fillStyle = '#ffe9b8'; g.beginPath(); g.ellipse(S1[0] + (sx - S1[0]) * 0.8, 2122 + (2122 - sy) * 0.16, 10, 26, 0, 0, 7); g.fill(); }, 'screen', 0.8);
        }
        // it lands: a ring, a breath, a small blue flame that runs along the cable both ways
        const w = s - T1; if (w > 0) {
            for (const o of [0, 0.12]) { const r = (w - o) * 520; if (r > 0 && r < 300) { g.strokeStyle = `rgba(255,236,196,${0.8 * (1 - r / 300)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(S1[0], S1[1], r, r * 0.22, 0, 0, 7); g.stroke(); } }
            const L = once('cable1', () => Galga.open(CABLES[1], 10)), i0 = L.reduce((m, p, i) => (Math.hypot(p[0] - S1[0], p[1] - S1[1]) < Math.hypot(L[m][0] - S1[0], L[m][1] - S1[1]) ? i : m), 0), reach = 26 * smooth(0.12, 1.0, w), tw = Math.floor(s * 12);
            lit(g, () => { const G = g.createRadialGradient(S1[0], S1[1] - 30, 0, S1[0], S1[1] - 30, 260 + 380 * w); G.addColorStop(0, 'rgba(90,150,255,.7)'); G.addColorStop(1, 'rgba(20,50,140,0)'); g.fillStyle = G; g.fillRect(-200, 1400, 2000, 1100); }, 'screen', smooth(0, 0.2, w) * (1 - smooth(0.7, 1.1, w)));
            const F = []; for (let i = -26; i <= 26; i += 2) { const p = L[i0 + i]; if (!p || Math.abs(i) > reach) continue; const age = clamp((reach - Math.abs(i)) / 12), h = (46 + 92 * age) * (0.75 + 0.5 * D.hash(i, tw, 4)); F.push([p[0], p[1] - 6, 34 + 26 * age, h, 16 * (D.hash(i, tw, 9) - 0.5) * 2 - Math.sign(i) * 10, age]); }
            F.sort((a, b2) => a[1] - b2[1]); for (const [x, y, ww, h, ln, age] of F) { const hot = smooth(0.62, 1.05, w); tongue(g, x, y, ww * 1.5, h * 1.25, ln, 'rgba(24,60,190,.85)', 'rgba(70,130,255,.25)'); tongue(g, x, y, ww, h, ln, hot > 0.3 ? '#f28a24' : '#3f7dff', hot > 0.3 ? '#ffd873' : '#a9d0ff', 0.95); tongue(g, x, y, ww * 0.45, h * 0.5, ln * 0.5, '#eaf4ff', '#fffbe8'); }
        }
        g.restore();
        // the orange: it rises from below in three sheets, each with its own edge, until there is nothing else
        const up = clamp((s - 2.72) / 0.62); if (up > 0) {
            const FIRE = once('fire', () => { const R = Motion.rng('b1-fire'); return [0, 1, 2].map((j) => Array.from({ length: 11 }, (_, i) => ({ x: -80 + (i + 0.5 * R()) * 172, w: 250 + 170 * R(), h: 330 + 420 * R() ** 1.5, l: (R() - 0.35) * 190, p: R() * TAU, v: 5 + 5 * R() })).sort((a, b2) => b2.h - a.h)); });
            lit(g, () => { const G = g.createLinearGradient(0, 900, 0, 0); G.addColorStop(0, 'rgba(255,140,40,.95)'); G.addColorStop(1, 'rgba(255,110,30,.1)'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900); }, 'screen', up);
            [['#5c1208', '#8e2410', '#c2440f'], ['#a52c0c', '#cf4a10', '#f08a2a'], ['#d9550f', ORANGE, '#ffc05e']].forEach(([c0, c1, c2], j) => {
                const v = clamp((up - j * 0.11) / 0.78), y0 = lerp(1080, -120, v * v * (3 - 2 * v)); if (y0 > 1060) return;
                for (const f of FIRE[j]) { const sway = Math.sin(s * f.v + f.p), h = f.h * (0.86 + 0.14 * Math.sin(s * f.v * 1.7 + f.p * 2)), ln = f.l + 46 * sway, yb = y0 + 150; tongue(g, f.x, yb, f.w, h, ln, c1, c0); tongue(g, f.x + 12, yb + 20, f.w * 0.62, h * 0.72, ln * 0.7, c1, j === 2 ? '#f79a3a' : c1); tongue(g, f.x + 16, yb + 26, f.w * 0.26, h * 0.44, ln * 0.42, c1, c2, 0.9); }
                g.fillStyle = c1; g.fillRect(-60, y0 + 149, 1720, 1100);
            });
            if (s > 3.36) { g.fillStyle = ORANGE; g.fillRect(0, 0, 1600, 900); }
        }
        paper(g, env);
    });
})();
