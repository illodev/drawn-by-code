// i-ran · dev · the convenience store (sets/konbini.js) on its own: the three views with no
// finish filter, then the same three with the checks switched on (grey stand-ins of the
// cast at their marks and the metre grid). Flip SHOW to have the checks from the start.
//
// The small life is exercised too, clear of the stills at 1, 3 and 5 s: in 'akane' a gust
// rises from 1.15 s (what hangs swings) and the tube over the far gondola stutters when its
// own clock says so; in 'riku' a car goes by between 3.05 and 4 s and the moths circle the
// street lamp throughout.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/konbini/scene.js --at 1,3,5,7,9,11 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/konbini/scene.js --at 1.75,3.3,3.6 --size 1440   (gust, car)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const SHOW = { standins: false, grid: false };   // true: also in the first three shots
    const VIEWS = ['akane', 'riku', 'aisle'];
    const clamp = (v) => Math.max(0, Math.min(1, v));
    Motion.scene({
        fps: 24, duration: 12, logical: [1440, 1080],
        uses: ['styles/cel-anime/paint.js', DIR + 'sets/konbini.js'],
        shots: [[0, 2, 'akane'], [2, 4, 'riku'], [4, 6, 'aisle'], [6, 8, 'akane · checks'], [8, 10, 'riku · checks'], [10, 12, 'aisle · checks']],
        draw(g, t, env) {
            const i = Math.min(5, Math.floor(t / 2)), view = VIEWS[i % 3], checks = i >= 3;
            // the store's clock runs from 21:47:00; the film stops it by passing a fixed time
            const o = { clock: 21 * 3600 + 47 * 60 + t }, tt = Math.floor((t - i * 2) * 12 + 1e-6) / 12;   // the shot's own time, on twos
            if (view === 'akane') o.gust = clamp((tt - 1.15) / 0.35) * (0.8 + 0.2 * Math.sin(tt * 9));
            if (view === 'riku' && tt > 1.05) o.car = 0.17 + 0.39 * ((tt - 1.05) / 0.95);
            Konbini.back(g, env, view, t, o);
            if (checks || SHOW.grid) Konbini.grid(g, env, view);
            if (checks || SHOW.standins) Konbini.standins(g, env, view);
            Konbini.fore(g, env, view, t);
        },
    });
})();
