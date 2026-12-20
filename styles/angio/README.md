# Angio

[![A pulse travels along the retinal vessels and the exposure turns silver](strip.jpg)](https://illodev.github.io/drawn-by-code/#style/angio)

The first Angio study follows light through the vessels of the retina. The geometry
stays in place as the camera pulls back and the amber light gives way to silver.
The film then turns the field of view into a pupil and the iris into a letter.

[Explore the retinal lab](https://illodev.github.io/drawn-by-code/#lab/angio/retina) · [Try the live style](https://illodev.github.io/drawn-by-code/#style/angio) · [Watch Angio](https://illodev.github.io/drawn-by-code/#film/angio) · [Drawing guide](../../.claude/skills/style-angio/SKILL.md) · In testing

## Try it locally

Run these commands from the repository root after installing the dependencies.

```sh
node engine/new.mjs my-retina --style angio --duration 6
npm run preview
```

[The template](template.js) uses WebGL 2. Drag the time slider in the online style
viewer to inspect the same fork before and after the exposure changes.

## Inspect the original study

[The fixed view](plate.js) uses Canvas 2D and the original 736 × 600 coordinate system.
Render the fully exposed frame to compare it with [the photograph](https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg).

```sh
node engine/render.mjs styles/angio/plate.js --size 736 --at 3.5
```

In `plate.js`, set `view` to `'network'` to isolate the vessels. Adjust `width` for calibre,
`vessels` for contrast, `glow` for disc brightness, `detail` for fine branches and `texture`
for grain. A factor of 1 restores the fitted value. The renderer works without the photograph.

## Build another network

- [angio.js](angio.js) provides `Angio.build(map, {seed, spacing, rounds})`. A map gives
  the field size, an SVG path defining the growth area, named roots and ordered trunks.
  Each trunk specifies an ID, a root or parent anchor, a list of points and an optional
  profile of start and end widths and intensities. A crossing only joins two branches
  if they share an explicit anchor.
- [bacud.js](bacud.js) supplies the 78 retinal guides. [retina.js](retina.js),
  [photometry.js](photometry.js) and [exposure.js](exposure.js) describe the landmarks
  and fitted light field for this photograph. [fluorescein.js](fluorescein.js)
  projects the tree onto that field.
- [film.js](film.js) builds the close-up geometry, projects particles along the
  branches, moves the camera and draws the iris. The [full scene](../../sandbox/2026-12-19-angio/scene.js)
  uses three time samples during the move. The live preview uses one.

For a new subject, start with a new map and call `Angio.build`. Inspect the parent
links, radii and arrival times on the returned nodes. Then choose a light model and
camera for that subject. The current lens path and disc lighting are specific to this
retina. A new random seed changes the fine twigs of the same study.

## Credits

The retinal map and calibration adapt [*Fluorescein angiography*](https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg)
by L. Bacud (2007). The main vessels were traced as curves, smaller branches generated
and the illumination fitted to the photograph. The animation adds invented timing,
colour, camera motion, an iris and a synthesised score. This is an artistic study.

The map, fitted parameters, film and derived images are shared under
[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
The reusable software follows the [project licence](../../LICENSE).
