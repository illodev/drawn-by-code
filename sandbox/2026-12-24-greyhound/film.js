// The film: which shot plays at t. Each section file adds its shots by id:
//   Film.add('A03', (g, s, sh, env) => { … })
// s: seconds since the cut. sh: { id, a, b, len, u (0..1 through the shot), t (film second), say }.
const Film = (() => {
    const fns = {}, add = (id, fn) => { fns[id] = fn; }, list = () => SHOTS;
    const at = (t) => { let q = SHOTS[0]; for (const s of SHOTS) if (t >= s.a - 1e-4) q = s; return q; };
    // a shot not drawn yet: its number and what will happen in it
    function slate(g, q) { g.fillStyle = '#14161c'; g.fillRect(0, 0, 1600, 900); g.fillStyle = '#e9e2d0'; g.font = '600 90px sans-serif'; g.fillText(q.id, 90, 380); g.font = '34px sans-serif'; const w = q.say.split(' '); let l = '', y = 450; for (const a of w) { if (g.measureText(l + a).width > 1380) { g.fillText(l, 94, y); y += 46; l = ''; } l += a + ' '; } g.fillText(l, 94, y); }
    // draws a shot at film second t; another section's shot can be called for a join
    function shot(g, q, t, env) { g.save(); (fns[q.id] ?? ((g) => slate(g, q)))(g, t - q.a, { ...q, len: q.b - q.a, u: Math.min(1, Math.max(0, (t - q.a) / (q.b - q.a))), t }, env); g.restore(); }
    const byId = (id) => SHOTS.find((q) => q.id === id);   // page: a sheet of drawings instead of the film (dev/cast-*.js)
    // the draft's label: the film's second and the shot, small, for talking about it (tools/film.mjs --clean 1 leaves it out: the final)
    function label(c, t, env) { if (api.page || globalThis.CLEAN) return; const k = env.k, q = at(t), s = `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}  ${q.id}`; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.font = '600 20px ui-monospace, monospace'; const w = c.measureText(s).width; c.fillStyle = 'rgba(8,8,12,.55)'; c.fillRect(18, 858, w + 20, 28); c.fillStyle = '#f2ead6'; c.fillText(s, 28, 878); c.restore(); }
    // ---- the finish: what turns a built shot into a picture painted by a hand (paint/oil.js, spray.js, board.js), over the whole frame ------------------------------------
    // While a shot is drawn it says what in it is a cel (mark) and where the painter looks hardest (gaze). HOLD: drawings a second, by section or by shot: a picture in oils is not painted 24 times a second (8 where the camera stands, 12 where it travels); the airbrush holds a drawing for two frames where the lens stands and changes every frame where it runs with the dogs, or the ground stutters.
    const HOLD = { A: 8, B: 12, C: 0, ...Object.fromEntries([...['A01', 'A02', 'A06', 'A07', 'A12', 'A13'].map((q) => [q, 12]), ...['B01', 'B02', 'B03', 'B05', 'B06', 'B08', 'B09', 'B13', 'B16', 'B25', 'B26', 'B27', 'B28', 'B31', 'B34', 'B35'].map((q) => [q, 24])]) }, FIN = { A: { finish: 0.6 } }, cel = { c: null, g: null, on: null, eyes: [] };
    const held = (t) => { const q = at(t), n = HOLD[q.id] ?? HOLD[q.id[0]]; return n ? q.a + floor((t - q.a) * n + 1e-3) / n : t; }, { floor, max, min } = Math;
    const open = (g) => { const { width: w, height: h } = g.canvas; if (cel.c?.width !== w || cel.c.height !== h) { cel.c = document.createElement('canvas'); cel.c.width = w; cel.c.height = h; cel.g = cel.c.getContext('2d', { willReadFrequently: true }); } cel.g.setTransform(1, 0, 0, 1, 0, 0); cel.g.globalCompositeOperation = 'source-over'; cel.g.clearRect(0, 0, w, h); cel.on = g; cel.eyes.length = 0; };
    // fn(m): draws the same thing again, on the sheet that says what is a cel; keep false: this lies over the cels and is not one
    const mark = (g, fn, keep = true) => { if (g !== cel.on) return; const m = cel.g; m.save(); m.setTransform(g.getTransform()); m.globalAlpha = 1; m.globalCompositeOperation = keep ? 'source-over' : 'destination-out'; fn(m); m.restore(); };
    const gaze = (g, x, y, r, k) => { if (!cel.on || g.canvas.width !== cel.on.canvas.width || g.canvas.height !== cel.on.canvas.height) return; /* a sheet as large as the frame lies on the frame (Rig.together) */ const T = g.getTransform(); cel.eyes.push([T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f, r * Math.hypot(T.a, T.b), k]); };
    let last = null; const keyOf = (q, T, w) => `${q.id}:${T.toFixed(4)}:${w}`;   // the picture just painted: a held drawing is neither built nor painted twice
    function finish(c, t, env) {
        if (api.page || api.raw) return; const q = at(t), T = held(t), sec = q.id[0], o = { ...FIN[sec], ...FIN[q.id] }, w = c.canvas.width, h = c.canvas.height, key = keyOf(q, T, w);
        if (o.off) return; if (last?.key === key) { c.putImageData(last.im, 0, 0); return; }
        const im = c.getImageData(0, 0, w, h), P = { A: typeof Oil !== 'undefined' && Oil, B: typeof Spray !== 'undefined' && Spray, C: typeof Board !== 'undefined' && Board }[sec]; if (!P) return;
        if (sec === 'C') { const m = cel.g.getImageData(0, 0, w, h).data, M = new Uint8Array(w * h); for (let i = 0; i < M.length; i++) M[i] = m[i * 4 + 3]; o.mask = M; } if (sec === 'A') { o.focus = [...cel.eyes, ...(o.focus ?? []).map(([x, y, r, k]) => [x * env.k, y * env.k, r * env.k, k])]; o.seed = 7; }
        P.paint(im.data, w, h, o); c.putImageData(im, 0, 0); last = { key, im };
    }
    const drawAll = (g, t, env) => { if (api.page) return api.page(g, t, env); const q = at(t); if (!api.raw && last?.key === keyOf(q, held(t), g.canvas.width) && HOLD[q.id[0]]) return; open(g); shot(g, q, api.raw ? t : held(t), env); };
    const api = { shared: {}, add, at, draw: drawAll, shot, byId, label, list, fns, page: null, raw: false, finish, mark, gaze, eyes: () => cel.eyes, HOLD, FIN, held };
    return api;
})();
