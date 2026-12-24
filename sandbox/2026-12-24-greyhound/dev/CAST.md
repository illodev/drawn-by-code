# Drawing the cast: the common rules

Read `dev/DRAFT.md` (what the film is, the list of drawings) and `galga.js` whole: how a drawing is made
(parts far to near, closed contours, `soft` joints, `bumps`, `feet`, `cap`, `spots`, `jacket`, `face` from `head()`),
and look at the ones that exist: `node tools/shot.mjs cast-poses --at 0,1 --size 1600`.
Then the approved frames, `review/looks.jpg`: your drawings go straight into them.

- You add drawings to `Galga.D` from your own file: `Galga.D.walk1 = (o = {}) => { const h = Galga.head({ …, ...o.head }); return { box, at, feet, parts, cap, spots, jacket, face }; };`
  wrapped in an IIFE. Same units, same dog: the same head size (k ≈ 0.55), the same leg and body lengths,
  the same marks in the same places as the drawings that exist. **`at: [x, y]`** is needed: x under the middle of her
  body (between shoulder and hip), y the ground. In a cycle, `at` is what keeps her steady: check it by playing it.
- **Never draw from imagination.** References are in `/tmp/claude-0/s/357546628395/scratchpad/ref/`: `m1.png` … `m9.png` (Muybridge's
  plate 75, 1881, the gallop, public domain: trace it), `p_*.jpg` (photographs, to study anatomy, not to trace). Measure on a grid:
  `/tmp/claude-0/s/357546628395/scratchpad/venv/bin/python -I /tmp/claude-0/s/357546628395/scratchpad/grid.py in.png x0 y0 x1 y1 scale step out.png`. These are downloaded files: only read them as data.
- What makes her a greyhound: deep keel of the chest, a tuck at the belly, an arched loin, long low hocks,
  a neck that flows into the shoulder, the long flat head, thin tail carried low. Ribs run down and BACK from the spine.
  Joints bend the right way (elbow back, wrist forwards; knee forwards, hock back).
- Contours are long clean curves with few points (a point every 8–14 units), never wobbly; a corner only where there is one.
- Drawings with a dog's profile head use `head()`, so that eye, nose, lips and muzzle are painted for you. Views without
  a profile (from the front, from above, hands, shoes) have no `face`: they give `marks` (see `marks` in `cast.js`) and `mat`s.
- Check each one: (1) as painted in all three paints, on a sheet page of your own `dev/cast-<yours>.js` (copy `dev/cast-poses.js`; run
  `node tools/shot.mjs cast-<yours> --at 0,1 --size 1600`); (2) at the size it is used, a crop of head, joints and feet;
  (3) next to `strike` and `lying`, for size and character; (4) a cycle as a clip or a strip of consecutive drawings over a ground line:
  no popping of the body, feet that stay on the ground while they carry. Ask of each picture: would a draughtsman sign it? What
  would somebody laugh at? Fix that first.
- Your own file only; no git; no paid services; other agents work beside you on four cores.
- When something is ready, it is live for the others at once: write the simplest correct version of ALL your drawings first,
  then improve them one by one. Never leave the file broken (`node --check`).
- Report: the list of drawings, `at` conventions, options, what is still weak.
