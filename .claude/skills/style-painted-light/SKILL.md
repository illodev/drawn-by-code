---
name: style-painted-light
description: Painted Light style: hand-drawn animation lit after the drawing, as in the 2D features that paint light over flat shapes — one flat tone per form, light only as a narrow band on the edge that faces it and in shadow masses drawn by hand, one saturated hue per picture (blue nights, amber interiors), a near-black frame in the foreground, edges that break into sprayed grain, tall caricatured people with real sleeves and mittens. Use it for stories with characters, Christmas and winter tales, fairy tales, night scenes with lamps and windows, «like an animated film», «dibujo bien hecho», or when working with styles/painted-light/.
---

# Style · Painted Light

Reference: `sandbox/2026-12-24-the-last-train/` (the style test was approved by the user:
«Infinitely better… the setting is spot on»). The film made with it has 18 shots, sixteen
people and five sets.

## Code

`styles/painted-light/paint.js` → `PaintedLight` (here `P`). Set `P.res = env.k` once per scene.

- **`P.form(g, pts, { fill, layers, grain, fade, soft })`**: one form. `pts` is a closed outline
  (`[x, y, 1]` = a corner). Layers, painted in order, always inside the outline:
  - `{ edge: [dx, dy], blur, color, a, spray }`: a band along the side that looks towards
    `(dx, dy)`, as wide as the vector is long. `[0, 12]` is the **bottom** (lit from below),
    `[0, -12]` the top. Getting this sign wrong lights every trunk on its dark side.
  - `{ mass: pts, blur, color, a, mode, spray }`: a drawn mass of shadow or light.
  - `{ grad: [x0, y0, x1, y1, stops] }`, `{ paint: (c) => … }`: anything else, clipped.
  - `spray` 0…1: how much the soft edge breaks into dots. `fade` melts one end of a form into what
    is under it (a nose into a brow); `soft` puts the whole form out of focus.
- `P.line` (swells and thins: seams, twigs, lashes; never a contour), `P.dot`, `P.glow` (a pool of
  light, additive), `P.spray`, `P.ell`, `P.mix`.
- **People:** `figure.js` in the experiment: bones and IK, sleeves that bend in a curve, coats in
  panels, boots, mittens, a light per pose (`Figure.light({ to, w, cool })`) and acting on twos
  (`Figure.act`, `Figure.blend`). Its characters (`keeper.js`, `cast/*`) are the bar.
- **Light over a set:** two plates of the same drawing (night, lit) and a mask that grows
  (`film/time.js`: `Film.pool`, `Film.lantern`; `film/village.js` for a door that opens).

## Style rules

1. **A form is one flat tone.** Modelling lives in its edge: a crisp bright rim, then a soft
   saturated core. Never inflate a form with normals or a radial gradient: it turns into a balloon.
2. **Draw first:** straight against curve, things too tall and too thin, silhouettes that lean.
   Judge a figure as pure line, then flat, then lit, in that order.
3. **One hue per picture**, saturated (median light about 0.33, saturation about 0.68): a blue night
   (`#0e2840 #1b3d5c #21527a #2c77a8`, snow `#5aa6dc #a9d9f2`) or an amber room. The other
   temperature comes only from a source that is in the picture.
4. **Big masses of dark**, and a near-black frame in the foreground (a trunk, a beam, a jamb).
5. **Depth is value:** far = lighter, bluer, simpler; near = darker and more drawn.
6. **The light belongs to the clothes it falls on:** a navy coat at a lit door is a navy coat with a
   golden edge. Keep the night drawing under it at all times and lay the lit drawing through a soft mask.
7. **Snow lies on everything flat,** thick, lit on top and blue below, and overhangs.
8. **People on twos,** every drawing a new one; camera, snow, light and smoke on ones.
9. Forbidden: contour lines round forms, cute generic faces (dot eyes, pink cheeks), rubber
   bounces, a figure slid or hopped as a block, warm light with no source.

## Style checklist

- [ ] Squint: one hue, three values, the subject where the light is?
- [ ] Is every lit edge on the side of its lamp? (Name the lamp, then look at each form.)
- [ ] Every arm can be followed from the shoulder to the fingertips; no hand belongs to nobody.
- [ ] Necks come out of the middle of the collar; no collar, scarf or prop crosses a mouth that acts.
- [ ] Nothing shows through a face: a shut lid is the face's own skin with a lash line, a far eye is
      cut along the nose.
- [ ] Thrown snow, breath and flakes pass behind or beside faces, never across them.
- [ ] Every character has been looked at alone, whole and large, before the crowd shot.
- [ ] The beat the story depends on has a close framing (a look cannot be read in a wide).

## Lessons

- 2026-12-24 · the-last-train · The first version, shaded per pixel with normals and a lighting pass, had «a long way to go before it looks like the style»; a finish cannot fix a method. Measured against the reference, the light was in the wrong place: it lives at the edges and in drawn masses, over one flat tone.
- 2026-12-24 · the-last-train · A crowd sheet hides faults that the user finds at once (a neck off to one side, a strap that never reaches its bag, a hand with no arm): render each person whole and large, one a frame, and follow every limb with a finger.
- 2026-12-24 · the-last-train · A shut eyelid painted a tone lighter than the skin turns into a pale disc on every face in the film. The lid is the face's own skin; what says «shut» is the lash line and the crease.
- 2026-12-24 · the-last-train · A foreground light painted as a wash over a character (gold over a navy coat) makes mud. Two drawings of the same pose, one per light, joined by a soft mask that follows the body, keep the cloth's colour.
- 2026-12-24 · the-last-train · A hole wiped in a fogged window is cut round what must be read: its edge through a brow made a mask of the child's face; twenty units higher, up into the hair, it is a child at a window.
