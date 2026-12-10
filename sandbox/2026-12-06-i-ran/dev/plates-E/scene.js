// i-ran · dev · batch E of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-E/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["048", "049", "050", "051", "052", "053", "054", "055", "056", "057", "058", "059"], shots: ["048", "049", "050", "051", "052", "053", "054", "055", "056", "057", "058", "059", "055b"], label: true });
})();
