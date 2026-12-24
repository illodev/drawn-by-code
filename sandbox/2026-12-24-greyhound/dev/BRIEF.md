# One look frame each: the common direction

Read first: `../brief.md` (story), `../galga.js` (the dog), `../../../CLAUDE.md` (detail bar),
`../../../.claude/skills/engine/SKILL.md` (contract, determinism, speed). Look at
the dog as grey clay (`dev/shot.sh sandbox/2026-12-24-greyhound/dev/model.js 0,1,2,3,4,5,6`).

You paint ONE finished frame of the film in ONE of its three paints. It will be shown to the
user next to the other two as «this is how this part looks», so it is judged as the film. It
must not look like a generic cartoon, a bare silhouette, or flat vector shapes with a texture
on top. The bar is **well-made drawing**, looked at pixel by pixel.

## What the three frames share
- The dog is the drawing in `galga.js`, never redrawn, squashed or replaced. Its buffers carry
  the volume; your paint lights them. White coat, cinnamon hood and saddle.
- One hot red in the film: the race jacket (about #c8161d under white light).
- 1600 × 900 logical, rendered at 1920. The dog is the brightest, sharpest thing.
- The light has one clear source with a reason in the scene, and everything obeys it: dog, floor, walls, cast shadows.
- Depth in at least four layers, drawn as separate functions so a camera can move through them
  later and so parts can be animated (flames, dust, lights are functions of t).
- No text. No people as figures.

## The API
```js
const b = Galga.build('flight' | 'launch' | 'carry' | 'lying' | 'pupAsleep' | 'pupCarried', pxPerUnit, opts);
// opts.jacket: 1 → race jacket with number (opts.number). pxPerUnit = your scale × env.k
// b.w, b.h; per pixel: b.A cover, b.NX, b.NY, b.NZ normal (y down, z to the viewer), b.AO contact
// shade 0..1, b.FAR 1 on far limbs, b.CAP cinnamon, b.EAR, b.JAC jacket, b.NUM figure, b.TRIM its edging
const c = Galga.paint(b, (i) => [r, g, b8, alpha?]);   // shade each pixel → canvas
g.save(); g.translate(x, y); g.scale(k, k); Galga.put(g, b, c); g.restore();
const F = Galga.features(b);          // eye, iris, glint, lidLine, brow, nose, nostril, mouth, tongue, cheek, feet (toes, nails) as paths in dog units
const FP = Galga.features(b, 'pup');  // in 'carry', the puppy's
const M = Galga.muzzle(b);            // wire muzzle: hoops, bars, nose, strap, throat
```
`dev/model.js` shows how the paths are drawn. `closed`, `open`, `tube`, `place` are curve helpers.
Building a dog at 4–5 px a unit takes about a second: build and paint once (setup or a cache), then blit.

## Your files (touch nothing else; other agents are working next to you)
- `paint/<yours>.js`: one global with the paint's tools (how the dog is painted, plus the
  brushes or masks of the backgrounds), written to be reused for a whole film.
- `dev/<yours>/scene.js`: the frame, as a 4 s scene whose lights and air already move a little
  (keep the dog's drawing still). The frame shown is t = 1.
- Do NOT edit `galga.js` (report what you need changed), do NOT use git, do not use any paid
  service or generate images. Code, comments in English. Deterministic: `Motion.rng(seed)`, never `Math.random`.
- Scratch renders go in your `dev/<yours>/out/` (ignored). Render:
  `node engine/render.mjs sandbox/2026-12-24-greyhound/dev/<yours>/scene.js --at 1 --size 1920`

## How to work
1. Write at the top of your paint file what this manner really does (six points: edges, light,
   colour in shadow, texture, what it simplifies, what it never does) from what you know of real
   works in it. Then build tools for those points.
2. Block in the values first (three or four big shapes). Render, LOOK (Read the PNG). If the
   thumbnail at 480 px wide is not already striking, fix the composition before any detail.
3. Then form, then texture, then small true things: at least eight drawn things in any
   300 × 300 px region that is not deliberate calm; nothing repeated identically.
4. Crop at full resolution (head, paws, the dog's contour against the ground, each corner, each
   prop) and look at every crop. Fix. At least six rounds of render, look, fix. Compare it
   honestly with a professional's work in the same manner, name the three weakest things, fix
   them, and do it again.
5. Check for tangents (an edge that grazes the dog's outline, a post growing out of a head),
   floating feet, light from the wrong side, banding, hard rectangles from clipping, visible tiling.
6. Finish when nothing is «still off». Do not stop at the first version that works.

## Report (short)
The files, what each layer is and how it can move, time per frame, the three weakest things that
remain, what you would change in `galga.js`.
