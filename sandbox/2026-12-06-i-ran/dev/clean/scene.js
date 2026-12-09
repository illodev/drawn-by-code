// i-ran · dev · the film as dev/introb plays it, without the burnt-in label. The label's bar
// covers the frame's bottom 50 px, and whatever is wrong there goes unseen under it (a hole in a
// traced cel where it runs off the frame's bottom edge). Frames that are judged or shown as the
// film's are rendered from here; the label stays in dev/introb, where it tells the shots apart.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/clean/scene.js --at 104.8 --size 1440
(() => {
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/introb/scene.js', false); rq.send();   // (the player reads Motion.def as soon as this file has run)
    const scene = Motion.scene;
    Motion.scene = (def) => scene({ ...def, setup() { Board.state.label = false; return def.setup.call(this); } });
    (0, eval)(rq.responseText);
    Motion.scene = scene;
})();
