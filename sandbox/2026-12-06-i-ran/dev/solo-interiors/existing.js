// i-ran · dev · solo interiors · the existing views of the two sets this work adds to
// (sets/videoshop.js and sets/konbini.js), raw (no finish), one per second: rendered before and
// after the solo's views were added and compared pixel by pixel, to show that nothing of what is
// approved has moved.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/solo-interiors/existing.js --at 0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5,9.5,10.5,11.5,12.5,13.5,14.5 --size 1440 --out <dir>
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const PAGES = [
        ['videoshop wall', (g, env, t) => VideoShop.back(g, env, 'wall', t, {})],
        ['videoshop wall, the light', (g, env, t) => VideoShop.back(g, env, 'wall', t, { pass: 0.5 })],
        ['videoshop spines', (g, env, t) => VideoShop.back(g, env, 'spines', t, {})],
        ['videoshop spines, picked', (g, env, t) => VideoShop.back(g, env, 'spines', t, { pick: { k: 1 } })],
        ['videoshop counter', (g, env, t) => VideoShop.back(g, env, 'counter', t, {})],
        ['videoshop door', (g, env, t) => VideoShop.back(g, env, 'door', t, { door: 0 })],
        ['videoshop door, open', (g, env, t) => VideoShop.back(g, env, 'door', t, { door: 38, bell: 0.3 })],
        ['konbini akane', (g, env, t) => { Konbini.back(g, env, 'akane', t, { clock: 78420 }); Konbini.fore(g, env, 'akane', t, {}); }],
        ['konbini riku', (g, env, t) => { Konbini.back(g, env, 'riku', t, { clock: 78420, car: 0.4 }); Konbini.fore(g, env, 'riku', t, {}); }],
        ['konbini aisle', (g, env, t) => { Konbini.back(g, env, 'aisle', t, { clock: 78420, gust: 0.6 }); Konbini.fore(g, env, 'aisle', t, {}); }],
        ['konbini enter', (g, env, t) => { Konbini.back(g, env, 'enter', t, { clock: 78420, door: 0.5 }); Konbini.fore(g, env, 'enter', t, {}); }],
        ['konbini over', (g, env, t) => { Konbini.back(g, env, 'over', t, { clock: 78420 }); Konbini.fore(g, env, 'over', t, {}); }],
        ['konbini eyes', (g, env, t) => { Konbini.back(g, env, 'eyes', t, { clock: 78420 }); Konbini.fore(g, env, 'eyes', t, {}); }],
        ['konbini feet', (g, env, t) => { Konbini.back(g, env, 'feet', t, { clock: 78420 }); Konbini.fore(g, env, 'feet', t, { magazine: { fall: 0.6 } }); }],
        ['konbini stop', (g, env, t) => { Konbini.back(g, env, 'stop', t, { clock: 78420, stopped: true }); Konbini.fore(g, env, 'stop', t, { stopped: true }); }],
    ];
    Motion.scene({
        fps: 24, duration: PAGES.length, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/videoshop.js', DIR + 'sets/konbini.js'],
        shots: PAGES.map(([name], i) => [i, i + 1, name]),
        draw(g, t, env) {
            Cel.begin(g, env);
            PAGES[Math.min(PAGES.length - 1, Math.floor(t))][1](g, env, t);
        },
    });
})();
