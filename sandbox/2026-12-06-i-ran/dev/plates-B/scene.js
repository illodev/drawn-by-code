// i-ran · dev · batch B of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-B/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["013", "014", "015", "016", "017", "018", "019", "020", "021", "022"], shots: ["013", "014", "013b", "015", "017a", "016", "017", "018", "019", "020", "021", "020b", "022"], label: true });
})();
