// i-ran · dev · batch D of the plates (see dev/plates/film.js): its shots with their labels.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/plates-D/scene.js --at <t> --size 960
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/plates/film.js', false); rq.send();
    (0, eval)(rq.responseText);
    PlateFilm({ plates: ["035", "036", "037", "038", "039", "040", "041", "042", "043", "044", "045", "046", "047"], shots: ["035", "036", "037", "038", "039", "040", "041", "042", "043", "044", "045", "046", "047"], label: true });
})();
