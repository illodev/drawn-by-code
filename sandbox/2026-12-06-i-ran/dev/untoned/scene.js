// i-ran · dev · the film without its places' tones (dev/clean with UNTONED set): the frames a
// tone is measured on. tools/grade.py compares a shot's frame AS PAINTED with its reference
// still; measured on a frame that already has a tone, the fit would be the difference left
// over, not the tone.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/untoned/scene.js --at 138.6,140.3 --size 1440
(() => {
    globalThis.UNTONED = true;
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/clean/scene.js', false); rq.send();
    (0, eval)(rq.responseText);
})();
