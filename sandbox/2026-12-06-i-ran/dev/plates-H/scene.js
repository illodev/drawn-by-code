// i-ran · dev · batch H of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-H/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["086", "087", "088", "089", "090", "091", "092", "093", "094", "095", "096", "097", "098"], shots: ["086", "087", "088", "089", "090", "091", "092", "093", "094", "095", "096", "097", "098", "098b"], label: true });
})();
