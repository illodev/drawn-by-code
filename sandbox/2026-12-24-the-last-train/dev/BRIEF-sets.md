# Brief for whoever paints a set (stage 1) and then animates its shots (stage 2)

Read, in this order: `../direction.md` (all of it), `styles/painted-light/paint.js` (the header and `form`),
then look at the two images of the bar named there and at three or four of the references. Read `wood.js` and
`train.js` for how things are painted here; `Wood.parts` (`trunk, fir, fringe, frost, stubble`) and `Train.parts`
(`solid, snow, ledge, icicles, rod, carriage`) are yours to call, and so is `Lamp` (the keeper's lamp).

**Stage 1 (now): the set, empty of people**, at the bar of the approved frame. Your file(s), your global, your dev scene.
For people put grey stand-ins (`g.fillRect`, 1.75 m) in the dev scene only, to judge scale and the calm zone.
Finish with a report, at most 60 lines: the files; the global's functions with their parameters; horizon, feet lines, size of a
1.75 m person at each place; every lamp's position; depth order; what is animated and by which parameter; the ms per frame;
what you would still improve, honestly. Then stop: you will get a message with the cast's API to animate your shots (stage 2).

In stage 1 already think of the shot: camera moves are a transform over plates (paint them larger than the frame when the
camera will travel: `Film.plate(g, env, key, fn, { box, res })`), and what moves by itself is part of the set's life: smoke, flames,
drips, a cloth on a line, a sign that swings, snow sliding off a branch. A still picture is not a set.

Dev scene:

```js
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({ fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'wood.js', D + 'train.js', D + 'set/<yours>.js', { src: D + 'film/<yours>.js', optional: true }],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) { /* the set at film second t, then */ Film.finish(g, env, Film.MOOD[Film.at(t)]); } });
```
