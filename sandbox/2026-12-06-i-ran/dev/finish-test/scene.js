// i-ran · dev · the film with parts of its finish taken off, to find which part a viewer calls
// «the filter». The page's query picks the version:
//   ?v=a   the film as it is (the 'cel' finish over gouache-filtered backgrounds)
//   ?v=b   no finish at all: CelFilm.post is not run (no grain, no cream white, no softening)
//   ?v=c   b, and the backgrounds as painted: CelPaint.gouache does nothing
// The engine has no query passing, so each version has its own file beside this one
// (b.js, c.js: they set FINISH_TEST and load this).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/finish-test/b.js --at 21.2 --size 960
(() => {
    const V = globalThis.FINISH_TEST ?? 'a';
    const rq = new XMLHttpRequest();
    rq.open('GET', '../sandbox/2026-12-06-i-ran/dev/introb/scene.js', false); rq.send();
    const scene = Motion.scene;
    Motion.scene = (def) => scene({
        ...def,
        setup() {
            Board.state.label = false;
            const out = def.setup.call(this);
            if (V === 'c' && typeof CelPaint !== 'undefined') CelPaint.gouache = () => {};
            return out;
        },
        post(ctx, t, env) { if (V === 'a') return def.post.call(this, ctx, t, env); },
    });
    (0, eval)(rq.responseText);
    Motion.scene = scene;
})();
