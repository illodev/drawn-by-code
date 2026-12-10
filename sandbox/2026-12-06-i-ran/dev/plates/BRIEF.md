# «I ran» on plates: brief for a batch of shots

## What this is

«I ran» is a 1990s cel-anime music video (4:3, 1440×1080 logical, 24 fps, 304.5 s), drawn in
code. Its character shots were drawn with a rig and the user rejected them round after round
(deformed bodies and faces, runs that look bugged); the only shots they accepted were the ones
traced from reference stills. The user has now made **a reference still for every shot of the
film** (`private/refs/full/NNN_*.png`, 1448×1086, private, never committed) and says they are
right. The film is being rebuilt on them: **each shot is its reference, traced whole into a
plate of layers, and moved as cels are moved.** The reference is the target. Nothing is redrawn
by eye: no rig, no new hands, no new faces.

Everything is in `sandbox/2026-12-06-i-ran/` (paths below are relative to it; run commands from
the repo root, `/home/user/drawn-by-code`).

- `tools/plate.py`: a still → a plate (`plates/NNN.js`), from a recipe `plates/NNN.args`. Read its header.
- `cast/plate.js`: the runtime (`Plate`). Read its header: it is the whole API.
- `plates/timeline.js`: where each shot sits in the film: `Plate.TIMES[key] = [from, to, name, plate]`.
- `shots/<key>.js`: one file per shot; it registers the shot with `Plate.shot`.
- `shots/010.js` with `plates/010.args` is the worked example (a head split off, a lean, a blink).
- `tools/platecheck.py`: a shot's frames beside its reference, in one sheet.
- `dev/plates-<batch>/scene.js`: your batch's scene (labels on).

Every plate is already traced with the default recipe, and every shot exists as «the plate held
under a slow push in». Your job is to turn each shot of your batch into a finished shot.

Python is `/tmp/claude-0/s/768900886466/scratchpad/venv/bin/python` (call it `$PY`). Example:

```bash
$PY sandbox/2026-12-06-i-ran/tools/plate.py @sandbox/2026-12-06-i-ran/plates/032.args --overlay /tmp/claude-0/s/768900886466/scratchpad/ov/032.jpg
$PY sandbox/2026-12-06-i-ran/tools/platecheck.py sandbox/2026-12-06-i-ran/dev/plates-C/scene.js 032 --run 0.5
node engine/reference.mjs grid <ref.png> --box x,y,w,h --zoom 6     # a part of the still under a measuring grid
```

A command is cut after about two minutes: one shot per command.

## For each shot

1. **Look at the reference and at the cut.** Run the recipe with `--overlay` and look at the
   overlay (the layers tinted over the still, a 100-pixel grid). Is every figure in `fig`, whole
   (hands, feet, hair tips, what they hold)? Is anything of the set in it?
   - Fix the cut with `--add` / `--sub` / `--only` polygons, in the recipe file, with a comment
     saying what each is. A figure the model missed entirely (hands in a close-up, a tiny far
     figure) is given by `--add` polygons, or left in the background when it does not move.
   - Split off only what has to move on its own: `--split head:"..."` (a part of the figure),
     `--layer train:"..."` or `--wand cloud:"x,y,tol"` (a part of the set).
     **Cut along an ink line** (the jaw, a collar, a sleeve's hem, the hairline): a cut across
     flat skin or cloth shows as a faint seam. **Never cut through a hand or between fingers.**
   - Two figures that move differently: `--split akane:"..."` takes her out of `fig`.
   - Detail: the defaults are right for most shots. A plate file over 1.3 MB is too heavy: lower
     the background's detail (`--detail bg=4,7,12`) where it is soft or out of focus, and draw
     that layer with `soft` (a blur of a few pixels) so it reads as out of focus, not as blobs.
2. **Write the shot** (`shots/<key>.js`, wrapped in an IIFE, a header comment that says what
   happens and what moves). Times come from `Plate.TIMES[key]`, never typed in.
3. **Check it**: `tools/platecheck.py <your scene> <key>` and look at the sheet (reference,
   first, middle, last frame). With `--run a` you also get six consecutive frames: use it once
   per shot on the stretch where the most moves. With `--crop` you see a part at full size (use
   it for faces and hands). The first frame's «mean abs diff» against the reference should be
   under about 7 when the shot starts on the reference's framing; if it is not, find out why.
4. `node --check` the shot file.

Budget: about eight tool calls a shot. Look at one overlay and one or two sheets per shot, not more.

## What a finished shot has

The reference is one drawing; the shot is 1.2 to 10 seconds of film. It must not read as a
still photograph of a drawing, and it must never show a deformed figure. So:

- **A camera with a reason** (on ones, eased): a slow push in on a face, a pan along the way
  someone looks or goes, a pull back that reveals, a tilt down from the sky. 3 to 8 % of zoom or
  a slide of 30 to 120 pixels over a held shot; faster and further on an action. Not every shot
  pushes in: vary them, and keep a sequence coherent (what the previous shot of your batch does).
  Set `zmax` to the largest zoom you use.
- **The figures alive, on twos** (`Plate.twos`): breath (the figure 1–2 pixels up and down,
  slowly), a blink in every close or medium shot longer than 2 s (`Plate.lid` with the eye's
  opening as a polygon read under a grid; not on the first or last half second), a head that
  leans a degree or two, hair or a skirt's hem that sways (a split part turned 1–2° about where
  it hangs from), a hand's part only if it is cut along ink and moves very little.
- **The world alive**: one or two things of the set that move as they would: a train sliding
  by (a layer slid, repeated if it must be longer than the frame), a cloud drifting, a lamp
  that flickers, light on water that shimmers, a barrier's lamps blinking in turn, steam,
  motes in a beam, the aurora's curtains swaying, a star crossing. Draw lights and particles in
  code over the plate with `Plate.px` (soft discs, lines, `globalCompositeOperation = 'screen'`
  or `'lighter'`), deterministic: no `Math.random`, no `Date`, nothing kept between frames (a
  hash of an index is fine).
- **Walks and runs.** One drawing cannot cycle its legs, and legs turned at the hip as cut-outs
  are how the rig failed: do not. The device is the held pose: the figure bobs on twos at the
  pace of its steps (a walk about 1.9 steps a second, 2–3 pixels; a run about 2.9, 3–5 pixels),
  the camera travels with it, the background slides the other way a little (it is painted in
  behind the figure, so the figure can slide some tens of pixels), and for a run, speed lines
  or streaks in code and loose things (hair, a cable, a hem) flapping as split parts. Say in
  your report which shots are held poses.
- **Second framings.** A key with a letter (`013b`, `017a`, `020b`, `055b`, `098b`, `101b`) is
  another shot on the same plate: a nearer framing (zoom 1.6–2.4 on what the name says) or the
  same place a moment later. `Plate.shot('<plate>', { key: '<key>', zmax: 2.4, draw … })`.
- **Cuts inside a sequence.** `031a → 031b → 032` is one turn of her head in three drawings:
  no camera move may jump across those cuts. Wherever two of your shots are the same framing
  of the same moment, they must join.

## Limits

- You own only your batch's `plates/NNN.args`, `plates/NNN.js` and `shots/<key>.js`. Do not edit
  `cast/plate.js`, `tools/*.py`, `plates/timeline.js`, `dev/plates/film.js`, or anything else. If
  the kit lacks something, write a small helper inside your shot file and say so in your report.
- No lyrics on screen. No real brand names (if a still shows one, tell the lead). Do not retype
  the still's lettering.
- Hands are the still's, traced: never draw one, never bend one.
- Repo text (comments, recipes) in English.
- Do not commit, do not push, do not render videos: stills and sheets only.

## Report (your final message)

One line per shot: key, what moves, the first frame's diff, the plate's size, and anything still
wrong **as you see it in the sheet** (a seam, a blob where the still has detail, a part the cut
missed, a still that looks wrong itself: a sixth finger, a different shoe). A shot you did not
finish is listed as not finished. Do not call a shot fine because it is better than before.

## Second pass: the tool now keeps what the first pass had to put back by hand

Every first-pass report named the same two faults of the trace, and several shots worked round them
with data read off the still and embedded in the shot file. Both are fixed in the tool, so the
workarounds come out.

**What changed (tools/plate.py, cast/plate.js, tools/platecheck.py, dev/plates/film.js):**

- **Smooth fields.** What has no edge on the still (a sky's gradient, an aurora, a lamp's glow, a beam,
  haze, a wall in soft light) is no longer flat shapes or blobs: the tool measures every shape against
  the still's smooth field and paints it from that field where it is the closer (a grid of colours kept
  in the plate, up to 8 fields a layer). Nothing to ask for: it is on for every layer. Measured on seven
  sky plates (mean abs diff, flat render against the still): 105 6.7 → 3.2, 106 11.4 → 2.3, 099 10.1 →
  2.1, 057 7.5 → 2.8, 083 12.8 → 2.5, 084 4.3 → 2.4, 079 3.3 → 2.3.
- **Thin lines.** The pre-filter is gentler, and figures are traced at twice their size: mouths, lashes,
  nostrils, blush ticks, hair strands come through. `--detail` takes a fourth number, the enlargement:
  defaults are `bg=4,8,10,1` and `fig=4,8,10,2` (a layer with no entry takes fig's). **A three-number
  entry in your recipe traces at 1×**: give every figure layer its fourth number (`head=2,8,6,2` for a
  close-up face, `fig=4,8,10,2` otherwise). A background takes `,2` only where lettering, wires or far
  figures need it, or put those in a `--layer` of their own traced at 2. Plates weigh more now: keep
  each under 1.8 MB, most under 1.2 (coarsen the background first: `bg=6,8,12`).
- **The finish.** The grain is the references' own now (fine, not blotchy) and the finish no longer
  blurs. A blink is three drawings (a quarter of a second). The frame on a cut belongs to the new shot.
  platecheck sorts its frames by time and takes two times on one frame.

**What to do, for every shot of your batch:**

1. Fix the recipe's `--detail` as above and trace again: `python3 tools/plate.py @plates/NNN.args`.
2. **Take out every workaround the tool now covers**, then look: skies, glows, beams, haze repainted
   from measured grids or downsamples; pixel patches of the still; maps of the difference to the still;
   lines, mouths and wires put back from the still by a script or point by point. Hard rule from here
   on: **a shot file holds no data read off the still by a script, and no base64**; only what a person
   reads off a grid (a polygon for an eye, a lamp's position and colour, a dozen star positions), and a
   shot file stays under 25 KB. What is drawn in code as its own thing (stars that twinkle, motes,
   streaks, a lamp coming on, a glint) stays.
3. Where the trace still falls short after that, use the kit first (finer detail on that layer, a layer
   of its own, `soft` on an out-of-focus background) and say in the report what the tool cannot do.
   Do not embed data to cover it.
4. Fix what your first-pass report listed as still wrong, wherever the new trace makes it fixable
   (faces, hair, lost lines, blotchy glows, flat skies, smears behind a slid figure).
5. Check every shot again with platecheck (first, middle and last frame, and full-size crops of faces
   and hands) and compare with your first-pass numbers: a shot must not come out worse than it was.
   Look at the cut to the next shot of your batch where the two share a move.

Same limits as before: your batch's `plates/NNN.args`, `plates/NNN.js` and `shots/<key>.js` only; no
commits; no video renders except a short run to judge a motion; never split or bend a traced hand.
Report per shot: diff before → after, plate weight, what you removed, what is still wrong.

## After the second pass (the kit as it stands)

Found by the second pass and fixed in `cast/plate.js` (no plate needs tracing again for them):

- **No dark rim at the frame's edge.** A smooth field no longer fades out over its last half cell;
  a layer that ends inside its raster's last pixel is closed; and every plate shot is drawn 4 px
  larger about the frame's middle, because the stills carry a darker line along some edges. A
  camera at zoom 1 is safe: do not start cameras at 1.006 or draw the background twice for this.
- **Darks are the still's.** The finish no longer clips what is darker than the film's ink.
- **No hairline on the shapes.** Thin lines are the trace's own width (they were 0.8 px heavier).
- **`Plate.blink` shows its shut drawing** (half, shut, half on twos).
- `tools/platecheck.py` crops the still by the same 4 px before it measures.
- A face under about 100 px wide: a layer of its own (`--split faceA:"…"`, a box round the face,
  not the hair) traced at four times its size (`faceA=2,8,6,4`), drawn with the figure's own move.
  See `plates/095.args`.

