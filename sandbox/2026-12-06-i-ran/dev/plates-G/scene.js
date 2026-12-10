// i-ran · dev · batch G of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-G/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082", "083", "084", "085"], shots: ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082", "083", "084", "085"], label: true });
})();
