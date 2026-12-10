// i-ran · dev · batch I of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-I/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["099", "100", "101", "102", "103", "104", "105", "106"], shots: ["099", "100", "101", "102", "101b", "103", "104", "105", "106"], label: true });
})();
