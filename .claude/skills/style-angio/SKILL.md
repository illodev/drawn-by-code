---
name: style-angio
description: Use Angio for procedural vascular studies, angiography and the branching retinal network in styles/angio/. The first study is in testing.
---

# Style · Angio

[Film](../../../sandbox/2026-12-19-angio/) · [Kit](../../../styles/angio/) · [Contact sheet](../../../sandbox/2026-12-19-angio/review/sheet.jpg)

## Code

- Start from `styles/angio/template.js` for the moving view or `plate.js` for a fixed exposure.
- Call `Angio.build(map, {seed, spacing, rounds})` once during setup. Keep the seed fixed
  when comparing geometry or exposure. The retinal study uses 8.
- Render at physical pixel dimensions and composite at logical dimensions. The player
  already scales its context. Test the same fork at two viewport sizes.
- Use `AngioFilm.make(width, height, null, {credits: false})` for the live excerpt.
  Reserve the signed title for the complete film. Check the signature against the brief.

## Style rules

1. Trace the main curves and identify each fork. Only attach branches by parent identity.
   Give the generator a growth mask that leaves the important negative spaces open.
2. Follow the tree for the pulse. At a crossing, preserve the two independent arrival times.
   Keep light and particles inside the moving vessel profile.
3. Fit broad illumination first, then vessel contrast, then grain. In a change of exposure,
   keep the same network and move the light from amber to silver.
4. Tie the camera to a landmark the eye can track. In Angio the field becomes a pupil,
   and that iris becomes the last letter. The transition and timing are artistic choices.

## Detail checklist

- [ ] At full size the major forks taper smoothly. Small branches grow from visible parents.
- [ ] At 736 × 600 compare the disc, both arcades and the central dark area with the source.
- [ ] Direct seeks reproduce the same light, grain and positions as sequential playback.
- [ ] The brief and display credit the source and identify invented motion. Follow the source licence.

## Lessons

- 2026-12-19 · Angio · Use one tree across the change of colour. Check the two exposures at the same fork before reviewing the whole move.
- 2026-12-19 · Angio · Bind the output framebuffer before the first draw so a direct seek into the iris works even if no vessel pass ran.

The retinal study adapts [L. Bacud’s Fluorescein angiography](https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg) (2007) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
