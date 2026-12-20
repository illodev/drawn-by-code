# Labs

[Open Labs](https://illodev.github.io/drawn-by-code/#labs) · [Heart](https://illodev.github.io/drawn-by-code/#lab/soma/heart) · [Blood flow](https://illodev.github.io/drawn-by-code/#lab/soma/flow) · [Retina](https://illodev.github.io/drawn-by-code/#lab/angio/retina)

The home page loads only the small [registry](registry.js). The Labs index loads the [viewer](viewer.js) and one poster per family. An experiment imports its own drawing kit when opened. The film player offers **Explore this scene** during shots that have a matching experiment. It links to the first experiment in the family during other shots.

## Add an experiment

1. Register the family and its experiments in `registry.js`. Choose stable lowercase IDs. The first experiment is the default. Add a landscape `cover.webp` to the family folder. The index renders one entry per family.
2. Add `labs/<family>/<experiment>.js` with a named `create({canvas, poster, at, elapsed, signal})` export. Only the matching registry entry determines the import path. The function can return a promise. Check the abort signal after asynchronous work.
3. Return a renderer with `draw(state, dt)`, an accessible hint, source credits, and the name of the action to play or pause. Use `dispose()` to release resources. The viewer owns frame scheduling and suspends the renderer offscreen, in a hidden tab or while a film is open.
4. Define `views` as pairs of IDs and labels. Each range declares a key, label, initial value, integer bounds, and a unit or formatter. Set `fine: true` to put it behind Fine-tune. Use `when(state)` to show only relevant controls. For example, the valves view hides the wall cut and separation sliders. See [the heart](soma/heart.js) for view changes, dragging and an image fallback, and [the retina](angio/retina.js) for a 2D renderer.
5. For a film handoff, set the family film ID and the half-open interval of each shot in seconds. The current films run at 24 fps. Use the same camera function for the movie and its experiment. A link with `?at=14` opens at that instant with motion paused. For example, try [the heart section at 14 seconds](https://illodev.github.io/drawn-by-code/#lab/soma/heart?at=14). The renderer can omit the fade or title overlay.
6. Keep the sources and licence visible on the experiment. Check the initial view, a copied URL, mobile widths, reduced motion and a browser without WebGL.

## Check the site

From the repository root with the usual dependencies installed, run the following commands.

```sh
node site/build.mjs
node tests/labs.mjs
```

The test serves the build locally and checks loading boundaries, interactions, film handoffs and fallback paths. Set `MOTION_ANGLE=gl` for hardware rendering on Linux. For a local manual check, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory _site` and open [Labs](http://127.0.0.1:8000/#labs).

The anatomy and timing are artistic studies. The [SOMA](../styles/soma/README.md) and [Angio](../styles/angio/README.md) guides describe which structures and colours were adapted or generated.
