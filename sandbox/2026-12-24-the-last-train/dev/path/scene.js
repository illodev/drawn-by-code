// Dev scene of the wood and the path of lights. Runs on the film's own clock: C1 28.5–31.5, D2 45.75–50.25,
// D4 54–57.75 (grey stand-ins where the cast will stand). ?t outside those shots paints nothing.
const D = 'sandbox/2026-12-24-the-last-train/';
// proposal for Film.LOOK.lights: the night's finish with a lighter foot, so that gold low in the frame stays gold
const LIGHTS = true;
function finishLights(g, env) {
    const P = PaintedLight, L = { v: ['#ffffff', '#dbe3ec', '#7d90ab'], foot: '#c3ccd6', bloom: 0.34 }, [w, h] = env.px, bw = Math.ceil(w / 4), bh = Math.ceil(h / 4), q = P.scratch('bloom', bw, bh);
    q.filter = `brightness(0.8) contrast(2.1) blur(${7 * env.k / 2}px)`; q.drawImage(g.canvas, 0, 0, w, h, 0, 0, bw, bh); q.filter = 'none';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = L.bloom; g.drawImage(q.canvas, 0, 0, bw, bh, 0, 0, w, h);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; const G = g.createRadialGradient(w * 0.55, h * 0.46, h * 0.35, w * 0.55, h * 0.46, h * 1.08); G.addColorStop(0, L.v[0]); G.addColorStop(0.6, L.v[1]); G.addColorStop(1, L.v[2]); g.fillStyle = G; g.fillRect(0, 0, w, h);
    const F = g.createLinearGradient(0, h * 0.74, 0, h); F.addColorStop(0, '#ffffff'); F.addColorStop(1, L.foot); g.fillStyle = F; g.fillRect(0, h * 0.74, w, h * 0.26);
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.08; g.fillStyle = g.createPattern(P.tooth(1.25 * env.k), 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'wood.js', D + 'train.js', D + 'set/path.js', { src: D + 'film/path.js', optional: true }],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const id = Film.at(t), t0 = Film.S[id][0], T = performance.now();
        if (id === 'A1' || id === 'A2') Path.kit(g, env, Math.floor(t));
        if (id === 'D2') Path.wide(g, t, env, Ease.lerp(0.06, 1, Ease.inOut(Ease.seg(t, t0 + 0.1, t0 + 3.6))));
        if (id === 'C1') Path.devRun?.(g, t, env);
        if (id === 'D4') Path.devLane?.(g, t, env);
        g.getImageData(0, 0, 1, 1); const ms = performance.now() - T;
        if (LIGHTS && (id === 'D2' || id === 'D4')) finishLights(g, env); else Film.finish(g, env, Film.MOOD[id]);
        console.log(id, t.toFixed(2), Math.round(ms) + ' ms');
    },
});
