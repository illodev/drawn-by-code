# Angio · review

[Watch](https://illodev.github.io/drawn-by-code/#film/angio) · [Brief](brief.md) · [Automatic checks](review/auto.md) · [Frame sheet](review/sheet.jpg)

## Round 1 · A still to compare

The first brief asked whether the same code could draw different parts of the body.
The follow-up narrowed the test to a real retinal angiogram and a side-by-side comparison.

We separated the growth mask, roots and main guides from the generator.
The [fixed exposure](../../styles/angio/plate.js) uses a fitted background and a seeded tree.
At 3.5 seconds and 736 × 600 the scene reproduced the earlier reconstruction pixel for pixel.
That check compares two renders. The smaller vessels and some connections in the reconstruction
are estimates based on a single photograph.

## Round 2 · From the study to a film

The next request was a full film to introduce the style. A single move along the curved
retina keeps the forks in view when the light changes. The iris then takes the place of
the retinal field. Direct playback from the iris needs the default framebuffer bound
before drawing, even when the vessel pass has never run.

## Round 3 · Closing credit

The request was to sign the film together. The closing card reads **illodev × Codex**.
The original photograph has its own credit below. Both names also travel with the MP4.

## Round 4 · Engine review

The player already scales the drawing context. Switching the final blit to logical
dimensions keeps the scene framed at review size and full resolution. We inspected
full-size crops of the vessels, iris and closing card, then checked the live view,
its frame slider and the link to the film at desktop and mobile widths.

- The six-second template passed the automated review with no warnings. The fixed
  study deliberately holds the camera steady for comparison.
- The [full review](review/auto.md) flagged five nearly black frames in the opening and
  closing fades. We kept both fades. No repeatability or flash warnings appeared.
- The 34-second film has 816 frames and the original stereo audio. The score script
  reproduced the source PCM exactly. With WebGL 2 disabled, the style viewer offered
  five stills from the template.

![Angio contact sheet](review/sheet.jpg)

The retinal study adapts [L. Bacud’s Fluorescein angiography (2007)](https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
