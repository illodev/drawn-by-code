// Dev sheet of the village, at the film's own seconds: C2 31.5 · C3 34.5 · C4 39 · D1 42.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'wood.js', D + 'train.js', D + 'set/village.js', { src: D + 'film/village.js', optional: true }],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const man = (x, y, h, c = '#2a3444') => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y - h * 0.9, h * 0.07, h * 0.1, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - h * 0.09, y - h * 0.8); g.lineTo(x + h * 0.09, y - h * 0.8); g.lineTo(x + h * 0.17, y); g.lineTo(x - h * 0.17, y); g.fill(); };
        const V = Village;
        if (t >= 34.5 && t < 39) {
            const o = Ease.inOut(Ease.seg(t, 37.5, 38.3)), w = Film.storm(t);
            Film.plate(g, env, 'd-back', (c) => V.doorBack(c)); V.bigDoor(g, o); V.tin3(g, 0, { swing: 0.03 * w * Math.sin(t * 2.6) }); V.bigLight(g, o); for (const k of [35.25, 35.5, 35.75, 36.75, 37]) V.knockDust(g, t - k);
            if (o > 0.6) man(668, 772, 380, '#5a3020'); man(1010, 866, 640);
            Film.plate(g, env, 'd-front', (c) => V.doorFront(c)); V.bough(g, t, w); Film.finish(g, env, 'night'); return;
        }
        if (t >= 39 && t < 42) {
            Film.plate(g, env, 'w-back', (c) => V.doorwayBack(c)); V.doorwayLife(g, t); man(800, 1560, 1390, '#3b2a30'); Film.plate(g, env, 'w-frame', (c) => V.doorway(c)); V.nail(g); V.lantern(g, Ease.seg(t, 40.5, 40.7), { swing: 0.02 * Math.sin(t * 3), k: Film.flick(t) }); Film.finish(g, env, 'night'); return;
        }
        if (t >= 5 && t < 6) { g.fillStyle = '#12304c'; g.fillRect(0, 0, 1600, 900); [[300, 6, 0], [900, 6, 1], [1300, 2, 1], [1420, 0.538, 1], [1480, 0.17, 1]].forEach(([x, k, l]) => { g.save(); g.translate(x, 80); g.scale(k, k); if (l) Tin.light(g, 0.6); Tin.draw(g, l, 1); g.restore(); }); return; }
        const O = t < 42 ? () => 0 : (a) => Ease.out(Ease.seg(t, a, a + 0.5)), at = [42, 42.75, 44.25, 43.5, 43.75, 43.5, 44], op = at.map(O), all = op.reduce((a, b) => a + b, 0) / 7, w = Film.storm(t);
        const lit = V.litOf({ open: op }); V.square(g, t, env, { open: op, wind: w });
        V.thing(g, env, 'fir', lit); V.thing(g, env, 'well', lit);
        man(880, 740, V.size(740)); V.thing(g, env, 'sledge', lit);
        V.powder(g, t, w);
        Film.plate(g, env, 'v-front', (c) => V.front(c));
        Film.finish(g, env, Film.MOOD[Film.at(t)]);
    },
});
