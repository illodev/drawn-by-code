# SOMA

**SOMA · The Beating Heart**
Drawn by Code · illodev × Codex

[Explore the heart](https://illodev.github.io/drawn-by-code/#lab/soma/heart) · [Inside a vessel](https://illodev.github.io/drawn-by-code/#lab/soma/flow) · [Watch the film](https://illodev.github.io/drawn-by-code/#film/soma) · [Drawing guide](../../.claude/skills/style-soma/SKILL.md)

[![SOMA film and live studies](strip.jpg)](https://illodev.github.io/drawn-by-code/#style/soma)

## Drawing kit

Start with [template.js](template.js) for a short arc around the heart. Use `await Soma.make(canvas, SomaHeart, 1)` once and call `heart.draw(options)` for each frame. Times are seconds, angles are radians, and span is the vertical extent in model millimetres. Use `split` from 0 to 1 to separate components. Try a span of 320 when fully separated. The section plane advances from the camera along the view axis. Set `section` to 5 to expose the chambers or 220 to see the exterior.

[film.js](film.js) exports the camera in `SomaFilm.shotAt(t)` so the lab and the film share the same shot. [blood.js](blood.js) draws the separate scale study of biconcave cells. The [film folder](../../sandbox/2026-12-19-soma/) contains the original score and a reproducible [geometry pipeline](../../sandbox/2026-12-19-soma/geometry/).

The two scenes use WebGL 2. The lab offers six rendered views of the heart and a still of the vessel on browsers without WebGL. The heart also uses DecompressionStream.

## Adapted geometry

- Kristen Browne and Heidi Schlehlein (2024). [3D Reference Organ for Heart, Female v1.3](https://doi.org/10.48539/HBM449.SHRV.225). [Human Reference Atlas record](https://lod.humanatlas.io/ref-organ/heart-female/v1.3/).
- Kristen Browne and Heidi Schlehlein (2024). [3D Reference Organ for Blood Vasculature, Female v1.3](https://doi.org/10.48539/HBM322.KKFC.394). [Human Reference Atlas record](https://lod.humanatlas.io/ref-organ/blood-vasculature-female/v1.3/).

Both datasets use the Visible Human Dataset from the US National Library of Medicine. The atlas models are licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The same attribution applies to the adapted anatomical mesh in heart.js, the stills, the viewer and the film.

The adaptation selects individual structures, changes coordinates, trims vessels, joins seams, reconstructs outlet rims and closes small openings. It simplifies and subdivides surfaces, adds illustrative fat and fine vascular branches, replaces materials, and applies an animated deformation. The section plane, separation, heartbeat and transition into a separately generated vessel are designed for the film. Vessel colours and circulation timing are artistic choices. This independent adaptation has no clinical validation.

## Visual references

OpenStax, [Heart Anatomy](https://openstax.org/books/anatomy-and-physiology/pages/19-1-heart-anatomy) and [Erythrocytes](https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes). The cells and vessel interior are generated in code.

## Typography and sound

Lato Light and Regular by Łukasz Dziedzic. [SIL Open Font License 1.1](../../fonts/OFL-Lato.txt).

The stereo score and the pulse were synthesized for this film in [score.cjs](../../sandbox/2026-12-19-soma/score.cjs).
