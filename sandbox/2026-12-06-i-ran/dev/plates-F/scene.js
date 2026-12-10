// i-ran · dev · batch F of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-F/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["060", "061", "062", "063", "064", "065", "066", "067", "068", "069", "070", "071", "072"], shots: ["060", "061", "062", "063", "064", "065", "066", "067", "068", "069", "070", "071", "072"], label: true });
})();
