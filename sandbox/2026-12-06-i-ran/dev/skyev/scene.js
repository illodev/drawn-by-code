// i-ran · dev · the sky's events (sets/skyev.js): each effect on its own slot of time, over the
// town's night views (sets/town.js) and plain painted strips, with the crowd kit's figures (Mob)
// as markers only. The film finish ('print') as the film has it.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/skyev/scene.js --at 0.6,1.3,1.9,2.6,3.6 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const W = 1440, H = 1080;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const camOf = (c, y0 = 0) => {
        const f = (x, y, z) => { const p = c.pt([x, y + y0, z]); return [p[0], p[1], c.scaleAt([x, y + y0, z])]; };
        f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f;
    };
    // the events as verse2.js gives them, on this scene's clock
    const evAt = (t, o = {}) => {
        const tt = twos(t);
        return {
            cloud: { k: ease((tt - (o.in ?? -10)) / (o.inDur ?? 1.85)), glow: ease((tt - (o.glow ?? -10)) / (o.glowDur ?? 1.2)), to: ease((tt - (o.to ?? 1e9)) / (o.toDur ?? 1.4)) },
            beam: o.beamA !== undefined ? o.beamA : ease((tt - (o.beam ?? 1e9)) / (o.beamDur ?? 1.23)) * (1 - ease((tt - (o.to ?? 1e9)) / (o.toDur ?? 1.4)) * 0.6),
            aurora: ease((tt - (o.aurora ?? 1e9)) / (o.aurDur ?? 3.3)),
            landed: o.beam !== undefined ? o.beam + (o.beamDur ?? 1.23) : undefined,
            hour: o.hour,
            t: tt,
        };
    };
    const mark = (view, who) => Town.VIEWS[view].marks[who];   // [x, z, y]
    const L = (view, x, z, y, t, ev) => (col, k) => {
        const base = Town.under(view, col, x, z, y, t, k, ev), c = Town.cam(view);
        return ev && (ev.beam > 0 || ev.cloud?.to > 0) ? SkyEv.beamLight(c, ev, [x, y, z])(col, k, base) : base;
    };
    function figure(g, view, who, t, ev, psi, o = {}) {
        const m = mark(view, who);
        if (!m) return;
        const c = Town.cam(view);
        Mob.draw(g, camOf(c, m[2]), who === 'akane' ? 'girl' : 'riku', m[0], m[1], L(view, m[0], m[1], m[2], t, ev), { psi, shade: 1, ...o });
    }
    // a scene with the cloud and the beam over a town view: the sky's layer, the painting, the pool and
    // the far half of the column, the figures, the near half, what stands in front
    function town(g, env, view, t, ev, o = {}) {
        Town.back(g, env, view, t, SkyEv.sky(env, view, t, ev, { t0: o.t0 ?? 0, dur: 4, ...(o.train !== undefined ? { train: o.train } : {}) }));
        if (o.wash) SkyEv.auroraWash(g, view, t, ev.aurora);
        const c = Town.cam(view), beamOn = ev.beam > 0 || ev.cloud?.to > 0;
        if (beamOn) SkyEv.beam(g, env, c, t, ev, { part: 'back' });
        if (o.figs !== false) {
            if (o.akane !== false) figure(g, view, 'akane', t, ev, o.psiA ?? -2.3);
            if (o.riku !== false) figure(g, view, 'riku', t, ev, o.psiR ?? 1.5);
        }
        if (o.mid) o.mid(g, c);
        if (beamOn) SkyEv.beam(g, env, c, t, ev, { part: 'front' });
        Town.fore(g, env, view, t, {});
    }
    // ------------------------------------------------------------------ plain painted strips
    const P = () => CelPaint;
    const sky = (g, top, cols, y0, y1, seed) => P().grade(g, [[-20, y0], [W + 20, y0], [W + 20, y1], [-20, y1]], [0, y0], [0, y1], cols.map((c) => P().C(c)), { seed, wob: 0.3 });
    function strip(g, env, key, draw) { Motion.sprite('dev/skyev/' + key, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => { draw(gg); P().gouache(gg, 1); }).draw(g); }
    // the six worlds of chorus 2 (and the solo's dawn), each a band of sky over a band of land, 480×540
    const WORLD_BG = {
        avenue: [['#1e2140', '#2b2c50', '#45406a', '#6b5274'], '#3a3448', '#20202e'],
        dawn: [['#8fa7c4', '#c9c3cb', '#efcdb9', '#ffe2b8'], '#8a9a8e', '#6a786f'],
        rice: [['#6d9fd0', '#8db6dc', '#b2cde4', '#d7e2e6'], '#8fb06c', '#6b8a50'],
        sea: [['#4f5f8c', '#9a7a92', '#e5a07c', '#ffc98c'], '#5a5a78', '#3c3d55'],
        mountain: [['#121628', '#1a1f36', '#242a45', '#2e3452'], '#1c2230', '#121720'],
        pier: [['#1c2040', '#262a4c', '#383a60', '#4a4468'], '#262a40', '#161a28'],
    };
    function worlds(g, env, t) {
        const keys = ['avenue', 'dawn', 'rice', 'sea', 'mountain', 'pier'];
        strip(g, env, 'worlds', (gg) => {
            keys.forEach((k, i) => {
                const x0 = (i % 3) * 480, y0 = Math.floor(i / 3) * 540, [cols, land, land2] = WORLD_BG[k];
                gg.save();
                gg.beginPath();
                gg.rect(x0, y0, 480, 540);
                gg.clip();
                gg.translate(x0, y0);
                P().grade(gg, [[-10, -10], [490, -10], [490, 380], [-10, 380]], [0, 0], [0, 380], cols.map((c) => P().C(c)), { seed: 'w' + k, wob: 0.3 });
                P().area(gg, [[-10, 372], [140, 360], [300, 366], [490, 356], [490, 550], [-10, 550]], P().C(land), { seed: 'l' + k });
                P().area(gg, [[-10, 450], [490, 440], [490, 550], [-10, 550]], P().C(land2), { seed: 'm' + k });
                gg.restore();
            });
        });
        keys.forEach((k, i) => {
            const x0 = (i % 3) * 480, y0 = Math.floor(i / 3) * 540;
            g.save();
            g.beginPath();
            g.rect(x0, y0, 480, 540);
            g.clip();
            SkyEv.round(g, env, x0 + 360, y0 + 150, t, { world: k, size: k === 'pier' ? 2.4 : 1.6 });
            g.restore();
            g.fillStyle = 'rgba(255,255,255,0.8)';
            g.font = '22px Hand';
            g.fillText(k, x0 + 14, y0 + 30);
        });
    }
    // sunrise over the sea from the air (for the ring, the curtains seen from inside and the white)
    function sunrise(g, env) {
        strip(g, env, 'sunrise', (gg) => {
            sky(gg, 0, ['#5f7ea6', '#8ea2bd', '#c7b2b4', '#eebfa4', '#ffd8a6', '#ffe8c0'], -20, 640, 'sunrise');
            P().area(gg, [[-20, 628], [W + 20, 622], [W + 20, H + 20], [-20, H + 20]], P().C('#7c8aa2'), { seed: 'sea', dir: 0 });
            P().streaks(gg, { x: 0, y: 630, w: W, h: 450 }, { seed: 'seaS', col: P().C('#9aa6b8'), n: 220, len: 160, w: 4, dir: 0, spread: 0.01, a: 0.5 });
            P().glow(gg, 720, 626, 380, 70, P().C('#fff0cf'), 0.7, 'screen');
        });
    }
    // the ground at first light from the ground2 camera (for the dawn beam): sky over the plain
    function dawnGround(g, env) {
        const c = Town.cam('ground2');
        strip(g, env, 'dawnground', (gg) => {
            sky(gg, 0, ['#93a8c2', '#bdbec8', '#e6c9bc', '#ffdcb8'], -20, c.cy + 4, 'dawnsky');
            P().area(gg, [[-20, c.cy], [W + 20, c.cy], [W + 20, H + 20], [-20, H + 20]], P().C('#8b9a86'), { seed: 'dawnplain' });
            P().grade(gg, [[-20, c.cy], [W + 20, c.cy], [W + 20, c.cy + 60], [-20, c.cy + 60]], [0, c.cy], [0, c.cy + 60], ['#b3b2a8', '#9aa391'].map((x) => P().C(x)), { seed: 'dawnhaze' });
        });
    }
    // the air at sunrise, a camera 20 m up beside the two
    let AIR = null;
    const air = () => (AIR = AIR ?? CelPaint.camera({ eye: [0, 21.1, -7.5], target: [0, 21.1, 10], f: 1100, cx: W / 2, cy: 600 }));

    const SLOTS = [
        // the cloud comes in from the cut, stops over her mark and lights from inside
        [0, 4, 'ground: the cloud', (g, env, t) => town(g, env, 'ground', t, evAt(t, { in: 0, glow: 2.2 }))],
        // the beam comes down onto her (lower and closer)
        [4, 8, 'ground2: the beam', (g, env, t) => town(g, env, 'ground2', t, evAt(t, { in: -9, glow: -5, beam: 4.3 }), { riku: false })],
        // the beam from the bank's view, held
        [8, 10, 'ground: the beam held', (g, env, t) => town(g, env, 'ground', t, evAt(t, { in: -9, glow: -5, beam: 7.0 }))],
        // nearer: the cloud glides his way, its light's edge comes up the grass to his feet
        [10, 13, 'slope: nearer', (g, env, t) => town(g, env, 'slope', t, evAt(t, { in: -9, glow: -5, beam: -5, to: 10.3, toDur: 1.4 }), { akane: true })],
        // the aurora opens over the roofs (the widest painting)
        [13, 19, 'wide: the aurora', (g, env, t) => town(g, env, 'wide', t, evAt(t, { in: -9, glow: -5, beam: -5, to: -5, aurora: 13.3 }), { wash: true })],
        // the aurora in the river
        [19, 21, 'river: reflection', (g, env, t) => { const ev = evAt(t, { in: -9, glow: -5, beam: -5, to: -5, aurora: 0 }); Town.back(g, env, 'river', t, SkyEv.sky(env, 'river', t, ev, { t0: 19, dur: 2 })); SkyEv.auroraRefl(g, env, 'river', t, 1); }],
        // the aurora in the last train's windows
        [21, 23, 'viaduct: the train', (g, env, t) => { const ev = evAt(t, { in: -9, glow: -5, beam: -5, to: -5, aurora: 0 }), x = -30 + 40 * (t - 21); Town.back(g, env, 'viaduct', t, SkyEv.sky(env, 'viaduct', t, ev, { t0: 21, dur: 2, train: x })); SkyEv.windows(g, env, 'viaduct', t, 1, x); SkyEv.auroraRefl(g, env, 'viaduct', t, 1); }],
        // the round cloud in each world of chorus 2
        [23, 25, 'worlds: the round cloud', (g, env, t) => worlds(g, env, t)],
        // rings under footfalls on air
        [25, 27, 'air: footfall rings', (g, env, t) => {
            sunrise(g, env);
            const c = air(), beat = 0.41, run = (twos(t) - 25) * 4.9, x0 = -4 + run * 0.0;
            for (let i = 0; i < 6; i++) { const tf = 25 + i * beat; if (t >= tf) SkyEv.ring(g, c, [x0 + (i % 2 ? 0.12 : -0.12), 20.02, 0], tf, t); }
            Mob.draw(g, camOf(c, 20), 'riku', x0, 0, (col, k) => CelPaint.mix(CelPaint.C(col), CelPaint.C('#ffe7c8'), 0.15 + 0.1 * k), { psi: Math.PI / 2, ph: (t - 25) / (2 * beat), stride: 1.4, shade: 1 });
            Mob.draw(g, camOf(c, 20), 'girl', x0 - 1.0, 0.3, (col, k) => CelPaint.mix(CelPaint.C(col), CelPaint.C('#ffe7c8'), 0.15 + 0.1 * k), { psi: Math.PI / 2, ph: (t - 25) / (2 * beat) + 0.5, stride: 1.4, shade: 1 });
        }],
        // her fade: motes of her rising up the beam
        [27, 30, 'ground2: her motes', (g, env, t) => {
            const ev = evAt(t, { in: -9, glow: -5, beam: -5 }), view = 'ground2', m = mark(view, 'akane'), fade = clamp((t - 27.2) / 2.4), c = Town.cam(view);
            Town.back(g, env, view, t, SkyEv.sky(env, view, t, ev, { t0: 27, dur: 3 }));
            SkyEv.beam(g, env, c, t, ev, { part: 'back' });
            const from = (i, tb) => { const f = clamp((tb - 27.2) / 2.4), h = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1, u = h(1); if (u < f * 0.5 || h(5) > 0.3 + f) return null; const y = h(2) < 0.5 ? u * 0.55 : 1.55 - u * 0.4; return [m[0] + (h(3) - 0.5) * 0.45, m[2] + y, m[1] + (h(4) - 0.5) * 0.3]; };
            SkyEv.motes(g, c, t, { from, t0: 27.2, rate: 40, life: 2.8, axis: [m[0], m[1]], top: 18, part: 'back' });
            const lx = document.createElement('canvas'); lx.width = g.canvas.width; lx.height = g.canvas.height; const lg = lx.getContext('2d'); lg.setTransform(g.getTransform());
            Mob.draw(lg, camOf(c, m[2]), 'girl', m[0], m[1], L(view, m[0], m[1], m[2], t, ev), { psi: -2.3, shade: 1 });
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - fade * 0.85; g.drawImage(lx, 0, 0); g.restore();
            SkyEv.motes(g, c, t, { from, t0: 27.2, rate: 40, life: 2.8, axis: [m[0], m[1]], top: 18, part: 'front' });
            SkyEv.beam(g, env, c, t, ev, { part: 'front' });
            Town.fore(g, env, view, t, {});
        }],
        // the curtains seen from inside, at sunrise
        [30, 33, 'air: inside the aurora', (g, env, t) => {
            sunrise(g, env);
            const k = 1 - 0.5 * clamp((t - 30) / 3), cam = CelPaint.camera({ eye: [0, 21.3, -6], target: [0, 21.3, 10], f: 900, cx: W / 2, cy: 520 });
            SkyEv.inside(g, env, t, k, { part: 'back', t0: 30 });
            const wl = SkyEv.insideLight(t, k, { t0: 30 });
            const Lw = (col, kk) => CelPaint.mix(CelPaint.mix(CelPaint.C(col), CelPaint.C('#ffe7c8'), 0.15 + 0.1 * kk), CelPaint.C(wl.col), wl.a);
            Mob.draw(g, camOf(cam, 20), 'girl', -0.45, 0, Lw, { psi: Math.PI, ph: (t - 30) / 0.82, stride: 1.4, shade: 1 });
            Mob.draw(g, camOf(cam, 20), 'riku', 0.45, 0.4, Lw, { psi: Math.PI, ph: (t - 30) / 0.82 + 0.5, stride: 1.4, shade: 1 });
            SkyEv.inside(g, env, t, k, { part: 'front', t0: 30 });
        }],
        // the white: the beam goes out
        [33, 36.5, 'the white', (g, env, t) => {
            const k = clamp((t - 33.1) / 3.2);
            if (k < 0.55) { const ev = evAt(t, { in: -9, glow: -5, beam: -5 }); town(g, env, 'ground2', t, ev, { riku: false }); }
            else dawnGround(g, env);
            SkyEv.white(g, k, { x: Town.cam('ground2').pt([mark('ground2', 'akane')[0], 4, mark('ground2', 'akane')[1]])[0] });
        }],
        // the beam at first light
        [36.5, 39, 'dawn: the beam', (g, env, t) => {
            dawnGround(g, env);
            const c = Town.cam('ground2'), ev = { ...evAt(t, { in: -9, glow: -5, beam: 36.7 }), hour: 'dawn' }, m = mark('ground2', 'akane');
            SkyEv.beam(g, env, c, t, ev, { part: 'back' });
            Mob.draw(g, camOf(c, m[2]), 'girl', m[0], m[1], (col, k) => SkyEv.beamLight(c, ev, [m[0], m[2], m[1]])(col, k, CelPaint.mix(CelPaint.C(col), CelPaint.C('#a9a4a6'), 0.35)), { psi: -2.3, shade: 1 });
            SkyEv.beam(g, env, c, t, ev, { part: 'front' });
        }],
        // (the cloud's two paintings large, unfinished: Sky.puff and the lit one, for checking the paint)
        [39, 40, 'cloud paintings', (g, env) => {
            g.fillStyle = '#2a2c55';
            g.fillRect(0, 0, W, H);
            const R = 150, box = { x: -R * 1.5 * SkyEv.WIDE, y: -R * 1.4, w: R * 3 * SkyEv.WIDE, h: R * 2.8 };
            const at = (x, y, sp) => { g.save(); g.translate(x, y); sp.draw(g); g.restore(); };
            at(360, 290, Motion.sprite('dev/skyev/bigpuff', box, env.k, (gg) => Sky.puff(gg, R, { seed: 'round', box, k: env.k, wide: SkyEv.WIDE })));
            at(1080, 290, Motion.sprite('dev/skyev/biglit', box, env.k, (gg) => SkyEv.litPuff(gg, R, { seed: 'round', box, k: env.k })));
            at(720, 790, Motion.sprite('dev/skyev/biglit2', box, env.k, (gg) => SkyEv.litPuff(gg, R, { seed: 'round', box, k: env.k, tmap: 'T' })));
            at(360, 790, Motion.sprite('dev/skyev/biglit3', box, env.k, (gg) => SkyEv.litPuff(gg, R, { seed: 'round', box, k: env.k, tmap: 'out' })));
        }],
    ];
    Motion.scene({
        fps: 24, duration: 40, logical: [W, H],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js',
            DIR + 'sets/skyev.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        shots: [[0, 4, 'ground: the cloud'], [4, 8, 'ground2: the beam'], [8, 10, 'ground: held'], [10, 13, 'slope: nearer'], [13, 19, 'wide: aurora'], [19, 21, 'river'], [21, 23, 'train'], [23, 25, 'worlds'], [25, 27, 'rings'], [27, 30, 'motes'], [30, 33, 'inside'], [33, 36.5, 'white'], [36.5, 39, 'dawn beam']],
        draw(g, t, env) {
            Cel.begin(g, env);
            const s = SLOTS.find(([a, b]) => t >= a && t < b);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, W, H); return; }
            s[3](g, env, t);
        },
        post(ctx, t, env) { if (t < 39) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
