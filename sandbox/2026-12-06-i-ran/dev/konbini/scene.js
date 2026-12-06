// i-ran · dev · the convenience store (sets/konbini.js) on its own: the three views with no
// finish filter, then the same three with the checks switched on (grey stand-ins of the
// cast at their marks and the metre grid). Flip SHOW to have the checks from the start.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/konbini/scene.js --at 1,3,5,7,9,11 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const SHOW = { standins: false, grid: false };   // true: also in the first three shots
    const VIEWS = ['akane', 'riku', 'aisle'];
    Motion.scene({
        fps: 24, duration: 12, logical: [1440, 1080],
        uses: ['styles/cel-anime/paint.js', DIR + 'sets/konbini.js'],
        shots: [[0, 2, 'akane'], [2, 4, 'riku'], [4, 6, 'aisle'], [6, 8, 'akane · checks'], [8, 10, 'riku · checks'], [10, 12, 'aisle · checks']],
        draw(g, t, env) {
            const i = Math.min(5, Math.floor(t / 2)), view = VIEWS[i % 3], checks = i >= 3;
            // the store's clock runs from 21:47:00; the film stops it by passing a fixed time
            Konbini.back(g, env, view, t, { clock: 21 * 3600 + 47 * 60 + t });
            if (checks || SHOW.grid) Konbini.grid(g, env, view);
            if (checks || SHOW.standins) Konbini.standins(g, env, view);
            Konbini.fore(g, env, view, t);
        },
    });
})();
