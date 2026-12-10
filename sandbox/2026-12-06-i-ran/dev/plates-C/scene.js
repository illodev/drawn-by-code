// i-ran · dev · batch C of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-C/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["023", "024", "025", "026", "027", "028", "029", "030", "031a", "031b", "032", "033", "034"], shots: ["023", "024", "025", "026", "027", "028", "029", "030", "031a", "031b", "032", "033", "034"], label: true });
})();
