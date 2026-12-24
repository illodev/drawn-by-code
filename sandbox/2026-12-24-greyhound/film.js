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
    const byId = (id) => SHOTS.find((q) => q.id === id), draw = (g, t, env) => (api.page ? api.page(g, t, env) : shot(g, at(t), t, env));   // page: a sheet of drawings instead of the film (dev/cast-*.js)
    // the draft's label: the film's second and the shot, small, for talking about it
    function label(c, t, env) { if (api.page) return; const k = env.k, q = at(t), s = `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}  ${q.id}`; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.font = '600 20px ui-monospace, monospace'; const w = c.measureText(s).width; c.fillStyle = 'rgba(8,8,12,.55)'; c.fillRect(18, 858, w + 20, 28); c.fillStyle = '#f2ead6'; c.fillText(s, 28, 878); c.restore(); }
    const api = { add, at, draw, shot, byId, label, list, fns, page: null };
    return api;
})();
