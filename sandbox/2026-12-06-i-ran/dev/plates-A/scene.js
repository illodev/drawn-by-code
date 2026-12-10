// i-ran · dev · batch A of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-A/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["001", "002", "003", "004", "005", "006", "007", "008", "009", "010", "011", "012"], shots: ["001", "002", "003", "004", "005", "006", "007", "008", "009", "010", "011", "012"], label: true });
})();
