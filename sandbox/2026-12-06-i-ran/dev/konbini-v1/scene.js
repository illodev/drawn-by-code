// i-ran · dev · what verse 1 adds to the convenience store (sets/konbini.js), on its own: the four
// new views with their props, and the time stop in 'aisle'; then the same with the checks (grey
// stand-ins of the cast at their marks, the metre grid). No finish filter.
//
//   0–2 s   'enter'  the doors slide shut (o.door 1 → 0 over 0.6 s from 0.25 s)
//   2–4 s   'over'   the magazine lowers (o.magazine.lower 0 → 1 between 2.75 and 2.92 s)
//   4–6 s   'eyes'   the soft painting, the magazine's covers under where his nose will be
//   6–8 s   'aisle'  time stopped (o.stopped): the can, the petal, the rack, what hangs held
//   8–10 s  'feet'   the magazine drops in (o.magazine.fall 0 → 1 over 8–9.67 s) and lies open
//   10–12 s 'stop'   the time stop as the film has it (bars 70–72): the can, the petal, the clock held
//   12–24 s the same six with the checks
//   24–25 s the magazine on its own, close: inside ('over' pose seen from above) — for the detail
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/konbini-v1/scene.js --at 0.1,1.5,2.1,3.5,5,7,9.9,11 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/konbini-v1/scene.js --at 8.75,8.83,8.92,9.0 --size 1440   (the drop)
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/konbini-v1/scene.js --at 13,15,17,19,21,23 --size 1440   (checks)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const VIEWS = ['enter', 'over', 'eyes', 'aisle', 'feet', 'stop'], N = VIEWS.length;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;
    Motion.scene({
        fps: 24, duration: 25, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'sets/konbini.js'],
        shots: [[0, 2, 'enter'], [2, 4, 'over'], [4, 6, 'eyes'], [6, 8, 'aisle · time stopped'], [8, 10, 'feet · the drop'], [10, 12, 'stop · time stopped'],
            [12, 14, 'enter · checks'], [14, 16, 'over · checks'], [16, 18, 'eyes · checks'], [18, 20, 'aisle · checks'], [20, 22, 'feet · checks'], [22, 24, 'stop · checks'], [24, 25, 'the magazine']],
        draw(g, t, env) {
            if (t >= 24) {
                // the spread close from above (as 'over' has it), and its covers (as 'eyes' has them)
                g.fillStyle = '#5a5f58';
                g.fillRect(0, 0, 1440, 1080);
                Konbini.back(g, env, 'over', 0, { life: false });
                Konbini.magazine(g, env, 'over', { lower: 1 });
                return;
            }
            const i = Math.floor(t / 2), view = VIEWS[i % N], checks = i >= N, tt = twos(t - i * 2);   // the shot's own time, on twos
            const o = { clock: 21 * 3600 + 52 * 60 + 4 + tt };
            if (view === 'enter') o.door = clamp(1 - (tt - 0.25) / 0.6);
            if (view === 'over') o.magazine = { lower: checks ? 1 : clamp((tt - 0.75) / (2 / 12)) };
            if (view === 'aisle' || view === 'stop') Object.assign(o, { stopped: true, flick: 0, clock: 21 * 3600 + 52 * 60 + 31 });
            if (view === 'feet') o.magazine = { fall: checks ? 1 : clamp(tt / 1.67) };
            Konbini.back(g, env, view, t, o);
            if (checks) {
                Konbini.grid(g, env, view);
                Konbini.standins(g, env, view);
            }
            Konbini.fore(g, env, view, t, o);
        },
    });
})();
