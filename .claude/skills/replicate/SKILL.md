---
name: replicate
description: How to replicate a reference video 1:1 (or study a style from one) with the drawn-by-code engine, measuring instead of guessing, element by element, until the difference only shows when zooming in. Use it whenever the user gives a video to copy, recreate, match or "make it like this", when working on sandbox/2026-09-24-what-do-you-love, or when a piece has to reach the detail level of a finished film. Covers the workflow, the measuring tools in engine/reference.mjs, per-drawing choreography, recipes, pitfalls with their fixes, and splitting the work across parallel agents.
---

# Replicate a reference video

**Credit the original.** A replica is a study of someone else's work: name the author and
link the original in the experiment's `brief.md`, in `sandbox/INDEX.md` and wherever the
replica is shown (the README's gallery). Keep the reference video and its soundtrack out of
git (`out/`), and commit the replica's render without the original's audio (`-an`).

Worked example: `sandbox/2026-09-24-what-do-you-love/`, a replica of [a video by Kevin Ngo](https://x.com/kevin_t_ngo/status/2102437977435893771)
([@kevin_t_ngo](https://x.com/kevin_t_ngo)) (a 28 s paper-cutout film, 2160²,
24 fps, animated on twos). Its whole-video difference went 29 → 22.6 (animatic) → 14.2
(detail pass), and the user's verdict was «I have to zoom in to see differences». Its
`review.md` tells the story round by round; `segments/README.md` explains how it is built.

**Transcribing is copying.** A tool that reads an artist's pixels (or vectors, or frames) off
the reference and replays them is a copy of their art, not a drawing by code: keep that
data in the experiment's `private/` (gitignored), never commit or publish it, and say so in
the brief. What goes in the repo is the kit, the tools and the lessons (pixel-building).

Rights: a replica of someone else's film is an **internal study**. The reference video and
its audio stay in the experiment's `out/` (gitignored), never in the repo, and the result
is never published as ours.

## The detail gate (mandatory)

`node engine/detail.mjs <scene.js> <reference.mp4> --every 1` splits every instant into
6×6 zones and compares colour (after a blur) and texture (high-frequency energy: grain,
dots, noise, fine lines) with the reference. It passes only at the level of the replica the
user approved: colour median ≤ 8, p90 ≤ 27 (colour compared at a 12 px blur, over a halftone pitch, so dot phase is not a colour error), ≤ 6 % of zones too clean, ≤ 12 % too busy.
Nothing is shown to the user before it passes; agents working on elements run it on their
own instants (`--times`) and do not report «done» with a failing gate or a list of things
still off. «Too clean» almost always means a missing texture layer (print noise, paper,
fine hatching), not a missing object.

## The four principles

1. **Detail is the job.** Timing and palette give you an animatic. The user judges the craft
   of every element at a glance: a dog made of five ellipses, round hands, a ring drawn as
   one stroke or polygonal shapes read as low effort next to a reference built piece by
   piece. Hold every element to the style's detail bar (paper-cutout: «Detail» in
   **style-paper-cutout**).
2. **Measure, never eyeball.** Positions, sizes, colours, timing, speed: every number in the
   scene comes from a probe on the reference (below). Eyeballed values were wrong by
   15–50 % every single time (the flower 17 % small, the girl 47 units too high, the
   writing too slow, the '?' off the page).
3. **Work per drawing.** Hand animation changes drawing every 2 frames (1/12 s) and holds.
   Author motion as tables with **one row per drawing** (`d = Math.floor((t - t0) * 12 +
   1e-6)`), not as smooth curves; ease curves look wrong next to a film animated on twos.
4. **One element per file, compared at full resolution.** Every object is its own file with
   a small drawer contract; each is crop-compared against the reference until the same
   pieces, shapes, colours, textures and layering show side by side.

## Workflow

0. **Set up.** Reference in `<exp>/out/reference.mp4`; its audio extracted to
   `out/reference-audio.wav` and used as `audio: { mix: 'out/reference-audio.wav' }` so the
   renders are judged with the real timing. Logical space = the frame (`logical: [1000,
   1000]` for a square video: 1 unit = 2.16 px at 2160, and fractions × 1000 = units).
1. **Shot list.** `reference.mjs sheets --every 0.25` to read the film, `reference.mjs cuts`
   for the exact cut frames (cuts land on frames). Declare every cut, even 0.25 s cards, as
   a shot in `shots` (review.mjs then stops reporting them as jumps).
2. **Palette.** `reference.mjs colors <video> <s> name=x,y …` for every colour, never
   guessed.
3. **Animatic** of the whole film first (structure, timing, rough shapes), compared with
   `compare --every 0.5`. Then the detail pass, element by element (most of the time goes
   here: in the example the detail pass took several times longer than the animatic).
4. **Measure each element.** Full-resolution crops with a grid
   (`ffmpeg -ss T -i ref.mp4 -frames:v 1 -vf "crop=W:H:X:Y,scale=…,drawgrid=w=50:h=50:t=1:c=black@0.25"`),
   a strip of one shot's drawings (`-vf "select='not(mod(n\,2))',scale=400:400,tile=6x1"`),
   `box` for where a colour sits, `runs` for edges and bands, `track`/`face` for motion.
5. **Build** the element in its own file, authored in measured coordinates (reference
   pixels or logical units around an anchor), so that it lands 1:1 with scale 1.
6. **Calibrate against your own render.** Render the stretch small
   (`render.mjs --from a --to b --size 500 --out x.mp4`) and run *the same probe* on it.
   Compare the two tables and correct factors (our flower's horizontal reach turned out to
   be 0.92 R, not 1.07 R as assumed).
7. **Crop-compare** (`compare --times … --crop x,y,w,h`, fractions) until the side by side
   matches; then the whole video (`compare --every 1`) for the number. The number helps;
   your eyes decide. Look at every image you produce.
8. **Log the round** in `review.md` (what the user said, in English, what was measured, what
   changed, the new number) and move the lessons into the skills.

## Measuring tools (`engine/reference.mjs`)

| Command | What it answers |
|---|---|
| `sheets <video> --every 0.25` | the film at a glance, labelled with seconds and frames |
| `cuts <video>` | exact cut frames |
| `colors <video> <s> name=x,y …` | the palette (5×5 px mean at fractions of the frame) |
| `box <video\|png> <s> --color #hex --region x0,y0,x1,y1` | where a colour sits (2–98 % box, logical units): hair, ink of a text, a prop. Run it on your still too |
| `runs <video\|png> <s> --row 0.6` (or `--col`) | colour runs along a line: paper edges, margins, sky bands, ruled lines |
| `track <video> --color #hex --from --to [--crop]` | per frame: centre, box, area of a colour. The motion of a character (bounce, squash, reach) |
| `face <video> --body #hex --from --to` | per drawing: centroid of the dark marks inside the body colour = where the face is, even when the limbs change |
| `compare <scene> <video> --times … [--crop] [--every]` | side by side with a difference number per pair |

Throwaway probes are fine for one-off questions (a text's ink box, a column scan); when one
proves useful twice, add it here.

## Tracing a character from a still (`engine/trace.py`)

When the reference for a character is a still (a frame of the reference, or target art the
user supplies), its drawing is traced, not copied by eye. The tracer reads a flat-colour
figure inside a closed inked outline and writes a drawing file the cel kit paints
(`CelTrace`, see **style-cel-anime**): every paint as a closed spec, the ink as centre
lines with their measured weight, the irises as their own small drawings.

1. **Measure the irises** under a grid (`reference.mjs grid ref.png --box x,y,w,h --zoom 8`):
   centre and radii of each, to the outer edge of its outline. They go in as
   `--eye eyeL:cx,cy,rx,ry`.
2. **Name what will move** with boxes: `--group eyeL:x0,y0,x1,y1 mouth:… blush:…` (a region
   or a line belongs to a group when its whole bounding box is inside the box; name an
   eye's group like its `--eye`). Give an eye's box room for its lashes and their flicks:
   a lash that pokes one pixel out of the box stays behind when the eye shuts (list what
   lies round each eye and is in no group before animating it). The paint round a named part
   is laid under it, so what the part uncovers when it moves or goes is never a hole. Cut
   away what touches the figure and is not it with `--exclude "x,y;x,y;…"` (a chair's back,
   a second figure).
3. **Run it** with `--preview pv.png` and lay the preview beside the still, the face at 4×.
   What to check: the outline closed all round, the lashes whole, no specks along the hair's
   edge, the eye whites present.
4. **Paint it in a dev scene** (`dev/cels/scene.js`: whole, through the finish, the face at
   3×) and compare with the still at the same framing. Sample five or six paints in both.
5. **Paints are targets.** The still is a finished frame: pass
   `paint: (c) => CelFilm.paint(c, look, { hue: 1 })` so the film's finish lands on the
   still's colours instead of casting them twice. `hue` matters when the still is printed
   warmer than the look: a skin whose red is beyond the look's white is brought down whole
   and keeps its hue; clipped channel by channel it turns grey-yellow. Add
   `white: '#…'`, the still's own white (its lightest flat paint), when the eye lights and
   the whites come out greyish beside the skin: near-neutral paints are then scaled so that
   the still's white lands on the look's, and coloured paints keep the hue rule.
6. **Animate it as a held cel**: the named groups scaled about their own anchors, the
   irises' state (`look`, `wide`, `rings`, `lightT`), the whole cel moved, marks drawn over
   it in the drawing's coordinates (`CelTrace.frame`). See «Moving a traced cel» below for
   hair, shut eyes and a turn.
7. **One character, one set of paints.** Two stills of the same character rarely agree (one
   close-up's hair was orange, every other still's auburn), and the shots cut one to the
   other. Pick the still most of the references agree with, map the other's paints onto it
   tone for tone (`SAME` in `cast/akanecel.js`), and give the character's authored drawings
   the same targets through `CelFilm.paint` (`REF` in `cast/akane.js`).

**Keep the recipe beside the drawing.** The whole command goes in `cast/cels/<name>.args`
(one option per line, `#` comments) and is run as `python3 engine/trace.py @<name>.args`: a
trace is retuned many times, and the tool's fixes must be re-run on every earlier drawing.

**A figure that is not on a plain ground** (a brown outline, a painted sky behind, a set
touching the hair):
- `--bg "x,y;x,y;…"` seeds the background by hand instead of from the frame's borders, and
  `--wall L` sets the lightness under which the outline stops the flood (a brown line needs
  about 40). `--figure mask.png` writes the mask: look at it before anything else.
- Where the ground is as dark as the line, or a prop touches the figure, cut along the
  figure's edge with an `--exclude` polygon measured under a grid.
- **In front of a painted set** (shelves, signs, a street) no flood works: `--cut
  x0,y0,x1,y1` cuts the figure out of its box by colour, from points inside it
  (`--fg "x,y;…"`, a dozen spread over hair, skin, clothes and every thin part: a wrist, a
  strand beside the cheek) and points of the set (`--bg`), and snaps the cut to the
  figure's own outline. Look at `--figure mask.png` first. A seed on the wrong side shows
  as a dot of the set's colour inside the figure; a part cut away needs a seed on it.

**A whole figure in front of a set** (`cast/cels/riku-back.args`: his back at the shelves)
needs more than seeds, and each of these is in the recipe with its reason:
- a seed may carry its radius (`"x,y,r"`): 4–7 px on a forearm, a wrist, the gap inside an
  arm akimbo, the gap between the legs. A gap that a `--bg` point was given in stays open
  (every other hole of the cut is the figure's);
- **black hair in front of a black shadow has no edge in the still.** No seed finds it.
  Open the darks up (gamma 0.42 on a 7× crop under a grid) to see what the still does
  show (the hair's strokes of light say where it reaches, the tapes seen between its
  points, the tips of the neck), take everything round the head away with one `--exclude`
  box, and give the head by hand, point by point: `--add "x,y;…"` is the figure whatever
  the cut says (applied after `--exclude`). The same for a dark part at the cut's edge (the
  dark face of a walkman);
- set that the colours give to the figure (a grey tape behind the knuckles, the shelf's
  edge between a sleeve and a forearm) goes with an `--exclude` polygon that follows the
  ink a pixel and a half outside it;
- `--darktones 3`: a large dark mass is split like any cell, so black hair keeps its
  strokes of light (they are as dark as a line, and were one paint with the black);
- `--inkmax 28`: folds drawn as thin wedges of the cloth's shade are a little lighter than
  the ink; under this lightness a line is ink, over it it keeps its colour (default 38,
  which inked them black);
- `--fine x0,y0,x1,y1`: a double stitch (two lines a pixel apart, a jeans pocket) is not
  joined into one band there. Joined, its middle is the cloth between the threads, and it
  came out as a wide pale band.

Look at the cut three ways before the preview: the mask over the still in magenta at
1.25×, the cut's outline over 7× crops of every difficult edge (head, nape, each hand, the
gaps), and only then the preview beside the still.

**A small figure in a wide shot** (`cast/cels/riku-seat.args`, `akane-window.args`: the pair
in the carriage, a head of 130 px and hands of 40):
- `--scale 3` reads the still enlarged three times (cropped to the cut's box). Every option
  and the drawing written stay in the still's pixels. At its own size a face came out as a
  blob; at 3× it has its iris (`--eye`), its lash and its mouth, and a hand its fingers and
  nails;
- **the set seen through the figure** (the seat between an arm and the body, the glass
  between fingers) is opened with `--gap x,y[,tol[,back]]`: the patch of that colour is
  flooded from the point and taken out. Sample the point's colour first and read the report
  (`gap 364,497: #6a3222, 19879 px of the cut`): a point that was on the hair took the head.
  With `back` 0 the ink bordering what is left stays the figure's, so a hand keeps its
  outline; a gap as dark as the line is opened and shrunk back by half a line;
- **where the set has the figure's own colour** (a bridge's girder behind her hand, the
  colour of her hair in shade) no tolerance tells them apart: `--fence "x,y;x,y;…"` draws a
  line no gap's flood crosses, measured under a 10× grid along the figure's edge;
- every piece of the cut that holds an `--fg` point is kept, not only the largest: a dress
  parts the calves and the shoes from the body, and they need their own points;
- `--peel` takes off a patch with more than its share (0.3 at a scale) of its edge on the
  figure's edge: the cut's margin outside the outline, which at 3× grows into a halo of
  the set's colour round a hand. **The preview's ground hid it**: it was lilac on a lilac
  ground. Look at the preview over a ground that is not the set's colour;
- `--strokes 3`: on a head this small the shine on black hair is strokes a pixel wide that
  no paint keeps; a white top-hat finds them and they are written as lines of their own
  colour;
- a detail a few pixels wide (a far eye, five across) comes out a tangle. Leave its patch
  as skin (`--blank`) and draw it over the cel from the still read pixel by pixel (a 28×
  crop with every pixel numbered: `FAR` in `cast/rikucel.js`);
- **check the drawing's own numbers, not only the preview**: its bounds and its eye's
  centre, printed from the file. The preview is drawn before the output goes back to the
  still's pixels, and it was right while the file was sixty times too small.

**Two full figures in a wide shot, outlined in brown** (`cast/cels/pair-air.args`: figures
of 760 and 650 px, faces of 90):
- `--reach 3`: the cut looks for the figure's outline up to 13 px outside the colour cut. A
  black outline is found from that far; a brown one with breaks in it lets the search out
  through every break, and the set is painted round the figure as a halo that wide. With a
  short reach the colour cut's own edge stands;
- **an iris is measured on rows of Lab values, not set by eye under a grid.** The white
  beside it is a sliver one to three pixels wide, told from the skin by its low chroma; set
  by eye the ellipses came out a third too wide, the whites were lost, and an iris clipped
  to a white that does not exist does not paint at all. With `--scale 3 --tones 12
  --keep 150` the whites then stay as paints of their own;
- `--peel 0.5` where small cells of the figure lie along its edge (a neck, a collar's end:
  0.3 took them off); the pockets of set the weaker peel lets back are flooded with `--gap`;
- **what a trace gives in one run and not in the next is not traced**: a hair clip a few
  pixels wide, an open mouth that came out as a red band over skin. `--blank` it and draw
  it in the cel's module from the still read pixel by pixel (the mouth can then close);
- lines a pixel wide and lighter than the outline (between the fingers of a fist) are not
  ink to the tracer: lay them by hand from the still's rows, a little darker and wider than
  the still has them, or the film's grain takes them;
- **a seed is placed on numbers, not on a crop of the preview** (the preview is cropped and
  enlarged: a «sky» seed landed on a sleeve). Print the mask and the lightness round the
  point as text first. And every new seed moves the cut somewhere else: once the cut is
  nearly right, fix with the options that touch only their own patch (`--gap`, `--blank`).

**A black-haired head against a night set** (`cast/cels/riku-window.args`: the hair's
strokes of light are the street's own navy):
- colour cannot part hair from street, so the cut takes street for hair. One `--exclude`
  polygon keeps the street beside the head out, and a `--gap` flood takes each patch the
  polygon and a lit band of the set leave apart; read each gap's report, since a seed whose
  colour is not in the cut takes 0 px and says so;
- a figure's straight edges against pale furniture (shoulders over a rack) are polygons two
  pixels outside their black line, **measured column by column**: a box drawn by eye cut
  25 px into the shoulder;
- **an iris's ellipse ends at the lash's lower edge**, not where the iris would end under
  the lash: the ellipse is «eye white» in the drawing, and run up into the lash it took five
  pixels off its thickness;
- the lash's shade on the white is a tenth of the white's cell: `--tones 12 --keep 150`
  keeps it as a paint;
- **the cut's margin is a rim of the set in the shot.** It ends two or three pixels outside
  the figure. `--peel` takes a pale margin off as a halo; a margin as dark as ink (a night
  street beside black hair) belongs to the dark mass and is painted as one of its tones, a
  blue outline round the hair. With `--peel`, `--darktones` and a `--wall` under `--ink` the
  tracer takes that off too (a lighter dark with more than `peel` of its edge on the
  figure's edge) and keeps a stroke of light inside the hair, which has black all round;
- **look at the cel on the shot's own ground before calling the trace done**: on the cel
  sheet's pale ground neither rim showed; against the dark store one was white and one blue.

**A medium or full shot** has the same eyes in a tenth of the pixels:
- `--tones 12 --keep 120`: a large cell (the face) is split into more paints, and a colour
  is kept from 120 px however large its cell, or the eye whites merge into the skin;
- lettering this small does not survive: `--blank "x0,y0,x1,y1>x,y"` gives its box the paint
  at the point and drops its lines, and the film sets the words in type over the cel in
  the `between` hook (`CelPaint.letter`, the cell's `u` and `v` following the surface's
  slope, colours sampled from the still). Small marks the tracing loses (a strawberry's
  seeds) are added there too, measured under a grid.

**A still with effects painted over the drawing** (cross-filter rays, a glow over the eyes):
- an iris the effect covers is not traced: measure its tones under a grid (centre and radii
  of the pupil, the dark top's edge, each light) and set them by hand with
  `CelTrace.iris(name, eye, { base, shapes, lines })` (`cast/akanecel.js`);
- a patch of paint the effect coloured goes back to the paint under it:
  `--repaint "x,y>x2,y2"` (the patch at the first point takes the paint at the second). Run
  with `--verbose` and read every line: the size of each patch and the two paints. A patch
  over 4000 px is refused, because the point was on the face and not on the speck;
- a stray mark a repaint does not reach is a line, not a paint: `--erase x0,y0,x1,y1` drops
  the lines whole inside the box.

List the small patches of the preview by colour and size to find them all (the eyes'
surroundings first), and check each against the still at 5×: a thin brown stroke by the eye
may be the lid's crease and not a ray.

**Moving a traced cel** (`cast/akanecel.js`: `box`, `arrive`). A traced cel is one
drawing; what the era did with one drawing is what it can do:
- **Hair in a gust** is two things. Locks in the hair's own paints, drawn *behind* the cel
  (their roots under the hair's lee side or behind an arm), which lift out as the gust
  rises: each leaves the mass going down, turns out with the wind and lifts at the tip, wide
  at the root and pointed, overlapping, with two thin wisps among them. And a field over the
  drawing (`CelTrace.draw`'s `warp: (x, y) => [x, y]`) that bellies the lee side out, presses
  the windward side in and bends the stray hair on top. The field must be continuous and
  zero over the face, the body, the hands and every named group: the paints tile the
  drawing, and a field that jumps opens a gap.
- **Shut eyes** are the still's own upper lashes turned over: leave the eye's group out
  (the skin is under it) and draw the group's dark paints and ink above the eye's middle a
  second time, flipped and flattened (`sy: -0.45`) onto the line where the lids meet. The
  lashes' flicks then point down and out, in the same hand as the open eye.
- **A turn that lands on the cel**: the authored drawings (the back view) take the cel's
  size and paints; from the drawing in which the character faces us it is the cel, arriving
  a little off its place and leaning (`dx`, `dy`, `rot` over three drawings), eyes shut,
  with the hair that trailed the turn coming round over the face (three wide locks drawn
  *over* the cel, overlapping into one sheet, no line across their roots), swinging back on
  the next drawing and streaming out behind as it settles.
- **Looking down** is the iris moved (`look`) under a lid lowered a fifth (`open: 0.8`),
  not the eye squashed to half.
- **An upper lid coming down on a traced eye** (`cast/rikucel.js`: `lids`): the lash and its
  shade are the lid's edge. Leave them out of the drawing (`only`), and in `between` lay
  them squeezed towards the row of the eye's two corners, which stay where they are; the
  skin is the same shapes laid at every step on the way down, so it covers the white and
  the iris exactly where the lash has passed; and the lash is laid twice, a few pixels
  apart, or it thins with the squeeze. Traced ticks that lay under the lid go with it.
- **Eyes that open wider open from the lower lid, irises and all** (the eye's group scaled
  about its lowest point). Shrinking the iris about its own middle pulls it out from under
  the lash, and a sliver of white shows over it.
- **A held close-up moves only its eyes**: a look is two drawings on twos (half way, there),
  and the one that holds opens a drawing later and shimmers. The head is not nodded to
  give it life: a furtive look is the eyes alone.
- **When the still is the shot's own framing, the set's camera goes to the still.** The cel
  stays where the still has it; the view's lens is lengthened and its centre placed until
  the rig it replaces has its eyes on the still's (render the rig once at the new camera to
  see where they fall). Whatever the set draws in front (a magazine, hands) follows.
- **A weight shift from behind** (`cast/rikucel.js`: `back`, `stance`) is one field over
  the whole figure: the pelvis goes over the standing foot (a share of the height: nothing
  at the feet, all of it at the hips, most of it above) and tips (that hip up), the
  shoulders tip the other way, the head leans about the nape a few drawings later; and the
  field is nothing round a hand that rests on something, so the arm gives and the hand
  stays. The still's own pose is the middle of the move, so neither end is far from it.
- **A light of the scene on a traced cel** is only what that light adds: the still is the
  room already lit. Take the room's light function at the paint with and without the
  passing light, and add a share of the difference (`segments/shop.js`).
- **The set takes the still's lens before the cel takes the set's size.** When the still is
  the film's frame redrawn but its set has other proportions (the carriage's window was 347
  high on the still and 312 in the film), measure two levels on both (the window's top and
  its sill) and set the view's focal length and horizon from them (`sets/night.js`, view
  `train`). The cel then goes in at the still's own size, on the still's own bench. Scaling
  the figures to the old set would have cut his thighs above the frame's bottom and asked
  for legs the still does not have.
- **Before a view takes a still's lens, check that the still has one.** Two standing figures
  give a horizon from their feet's rows and their heights (`(feet − h) / height in px` is
  the same share of each body's real height), and the still's ground gives another: on a
  generated still they need not agree (the pair above the clouds: 251 from the figures,
  about 500 from the clouds). The view given the figures' horizon showed the cloud sea up
  to the top quarter, their heads against cloud, and every sky effect laid out in shares of
  the frame fell under the horizon. The picture is the background's: keep the composition
  the still shows (their heads against the sky), put the cel at the still's place, and lay
  what touches the ground (a ring, a shadow) where each foot meets the frame
  (`z = f · eye / (row − horizon)`), not where a body of that size would stand
  (`segments/chorus3.js`, `pairFront`).
- **One drawing is one stride.** A traced pair coming at the camera does not run: it comes
  on in leaps on the beat (each figure up and down whole on twos, one half a beat after
  the other, what hangs a drawing late, a blink, a mouth that closes), with the field
  blended across the hands they hold so the clasp does not tear (`cast/paircel.js`). A true
  run needs a second still, of the other stride: say so to whoever makes the stills.
- **A vehicle's roll through people who hold on** (`cast/akanecel.js` `window`,
  `cast/rikucel.js` `seat`): a lean about what rests (her knees, his hips), growing with the
  height, on twos from the set's own roll; nothing round a hand that is planted; the ends of
  long hair a quarter of a second behind. A face with a traced iris rides the field as one
  piece: give its group `ride` (with `about`), or the iris stays while the head goes.
- **A shadow thrown on the set** is the cel's silhouette (`paint: () => colour`,
  `lines: false`) slid down the light, clipped to the surface that takes it and multiplied
  soft (`CelPaint.soft` with `op: 'multiply'`: one layer, so paints that overlap do not
  darken twice). Without it a traced pair floats in front of a painted bench.
- **What the story has and the still does not** (his headphones on her, from the pier to
  first light) is drawn over the cel in its own coordinates from the model sheet's paints,
  moved by the same field. A detail of the still that stands where it goes (a heart clip
  where the cup sits) is left out in the recipe (`--blank`).
  On a close-up the prop is built from the head the still shows (`cast/akanecel.js`,
  `phonesClose`): the head's turn from the two eyes' widths (which of a pair is seen at
  all), a round part as a cylinder on its axis with each section an ellipse at its depth
  (the near half of the wall, then the face turned to us), a band as the arc of the plane
  it lies in, and its size from a still that has the prop (a share of the head's width).
  A detail of the still that should stay *over* the prop (a hair clip the band passes
  under) is drawn a second time after it: `only` its paints and the lines with one of them
  at a side.
  Once it works on one cel, make it one piece for all of them (`cast/phonescel.js`: the
  geometry as parameters, mirrored by a `side`), and take its paints from a still that has
  the prop when there is one. A prop as dark as what it lies on (a black housing on black
  hair) takes the still's next tone up, or it is only its outline. Where it goes *under*
  part of the drawing and that part is one flat paint (a band under a lock of black hair),
  lay the covering shape over it in that paint: no second pass is needed.
- **Shut eyes on a cel whose lash is its own region** (`cast/rikucel.js`, `shutLids`): leave
  out everything of the eye's group and its iris, and lay the group's dark paints turned
  over about the corners' row (`scale(1, -0.64)`, a few pixels lower, twice). The ends
  stay up at the corners and the middle comes down to the lower lid: a calm shut eye.
- **A walk in a close-up is the whole cel, not its parts**: a dip on the beat and a small
  turn about the base of the neck (`rot` about `at`), on twos, lowest a little after the
  beat; whatever hangs (a lead) a quarter of a beat late.
- **A traced cel as light** (a face in the sky, a ghost, a reflection: its values mapped to a
  glow and laid with screen): the map sends darks to nothing, and a still's paints are not
  spaced for it. Whites one tone off the skin leave the eyes no brighter than the face; hair
  as dark as the lashes swallows them where the fringe hangs to the eyes. Give each paint
  that must separate a value of its own through the cel's `tint`, by paint (whites and the
  irises' lights to white, each hair paint between the skin and nothing, lights above
  shades), so the lashes, the pupils and the line are the only nothing; leave warm marks out
  (a blush is a grey smear of light). Place it by the set's fixed things, measured: the gap
  it must fit and what must not cross an eye (a pole stood through the old one's iris)
  (`segments/chorus1.js`: `faceInSky`).
- **A set's light written for the rig is not the traced cel's light.** It was tuned on the
  rig's pale paints; on a still's paints, already lit and saturated, it turned skin yellow
  and the hair's lights red. Give the cel the hour as what it does to a finished frame (a
  dimming, a small shift, a share of the way to the sky's colour) and compare with the
  shots on both sides of the cut.
- **A face a few pixels tall keeps its lines' own widths.** The kit inks every traced line
  at one weight, and at that weight an eye 21 px tall fills with ink. `weight: (line,
  usual) => factor` gives the lines whole inside the face's box their traced ratio (0.42 to
  1.2 of the kit's line) and stops a hand's lines at 1.2, where the still's line swells
  between two fingers; `eye: { line: 0.5 }` thins the iris's outline. The body keeps the
  kit's one weight.
- **Eyes that open from shut are the lid as a drawing** (`cast/akanecel.js`: `close`'s
  `lid`, `dev/akane-lids/scene.js` is the sheet). One value: 1 open, 0 the lids meet,
  negative shut. Between 1 and 0 the still's upper lash is squeezed towards the lower lid's
  row and the skin is laid where it has passed; shut, the lash is turned over along the
  lower lid, its flicks pointing down. Open on twos in four drawings (just parted, a third,
  two thirds, open) and let the lights shimmer only once open. Three things to hold to:
  the lid moves in y only (narrowed in x it uncovers the white's side: a white sliver
  beside a half-open eye); the squeezed lash gets its weight back a pixel at a time, never
  in steps of two (hatch stripes) and never more than the squeeze took; and the lid is
  clipped to the face and the eye's own skin, because a fringe hangs in front of it.
- **Which lines are the eye's is told by their two sides, not by the eye's box.** Under a
  fringe the box holds strands of hair too. `CelTrace.sides(name, line)` gives the paints at
  both sides of a line: hair on a side is the fringe's line and stays; a lash paint or the
  white on a side is the lid's and moves with it; skin on both is the crease. The same
  test tells a prop's lines from the body's.
- **A light of another scene over a traced cel washes a dark paint less.** A wash towards
  the light's colour laid evenly greys the lashes, the pupils and black hair, and the
  drawing loses its blacks: scale the wash by the paint's own lightness
  (`segments/verse2.js`, `beamRGB`), and pass it as the last step, after the print mapping.
- **A prop the still has and the shot's story does not** (headphones round his neck in a
  verse where she has the walkman) is framed out, and what is left of it in frame is
  skipped by what it is (its own paints, and the lines with one of them on a side and no
  skin on the other: `cast/rikucel.js`, `band`). Painting skin over it leaves its outline.
- **A reflection in a traced iris** goes inside it, over its tones and under its lights:
  `eye: { over(g, { nm, cx, cy, rx, ry }) }`, clipped to the iris. A cornea mirrors left to
  right; lay the sky's effect in the upper two thirds above a roofline, and keep the
  still's own lights on top, or the eye goes dead (`segments/verse2.js`, `hisEyes`).

Its limits: one drawing per still (a new pose or a turned head needs its own still or an
authored piece); flat colour only (a painted or airbrushed figure comes out as many
slivers); figures that overlap must be separated with `--include` and `--exclude`.

Pitfalls met while building it, each fixed in the tool:

| Symptom | Cause | Fix |
|---|---|---|
| The iris came out one dark blob with the lash | the iris's dark top and the pupil are the lash's colour and touch it | `--eye`: the ellipse is traced apart at four times the size, and is eye white in the main drawing |
| Thin bands of paint (an iris's ring) became lines | the black-hat disc was wider than twice a line | `--linemax`: the disc is just wider than the widest line |
| The outline broke at the figure's edge | the background's mask was grown 5 px back over the ink | grow it 3 px: only the wall's own margin |
| Brown specks along the hair | the soft edge between black and skin is a few pixels of a third colour | a paint narrower than a line is dropped and its neighbours grow into it |
| Gaps where lines meet | a junction is several skeleton pixels and each line stopped at its own | every line ends on the junction's centroid |
| The whole face tagged as an eye | a group took a region by its centroid | the whole bounding box must be inside the group's box |
| Black blobs in the hair's shade | every thick dark was painted the line's black | a thick dark keeps its own measured colour |
| The eye whites merged with the skin | a face is one cell, and five clusters were not enough for it | a large cell is split into up to eight |
| A small face is a blob, a hand a mitten | at the still's own size an eye is 20 px and a finger 4 | `--scale 3`: the still is read enlarged, options and output stay in its pixels |
| The hair fell off the head at a scale | the cut's snapping distances were in enlarged pixels: a ring was left between hair and face | every distance of the cut is in the still's pixels and scaled inside |
| A hand, the calves and the shoes dropped | only the cut's largest piece was kept | every piece with an `--fg` point is kept |
| A hand lost its outline after a gap | a dark flood ran along the ink | a gap with `back` 0 gives back the ink that borders the figure |
| A halo of the set round a hand | the cut's margin outside the outline, hidden by a preview ground of the same colour | `--peel`; look at the preview on another ground |
| A pale and a blue outline round black hair, only in the shot | the cut's margin: pale where the set is pale, and where the set is as dark as ink it is one of the dark mass's tones; the sheet's pale ground hid both | `--peel` with `--darktones` and a `--wall` under `--ink`; look at the cel on the shot's ground |
| A pale band beside a black prop the figure wears (the housing of a headphone cup), a band of it missing | the prop is as dark as the set behind it and went with the set in the cut: holes in the figure, which a pale test ground shows as highlights | measure what the cut left out by what the prop is and the set is not (no colour: chroma under 9 on a navy street) and give it back with `--add`, each patch two pixels into the figure (a slit a pixel wide beside it turns the next cell into a halo, and `--peel` takes it); look at the cel on a dark ground |
| Navy lights in black hair print violet, the pupil is lost in the iris | the print's black is higher than their red and green: only their blue stands above it | a navy keeps most of its step above the black, from the still's black to the print's (`stepped` in `cast/rikucel.js`) |
| A sliver of white over each iris in a wide-eyed drawing | the iris shrunk about its own middle left the lash | open the eye's group from the lower lid, the iris with it |
| A halo of sky round the whole figure | the cut looks for the outline 13 px outside the colour cut and got out through every break of a brown outline | `--reach 3` |
| The irises did not paint | set by eye a third too wide: no white was found, and an iris is clipped to its eye's white | measure the ellipse on rows of Lab values; `--scale 3 --keep 150` |
| A hole in a sleeve; streaks of sky let in far from the fix | a seed placed from a preview crop; every seed moves the whole cut | print the mask round the point first; late fixes with `--gap` and `--blank` |
| The background flooded into the figure, or stopped short of it | a brown outline is lighter than the ink threshold; a night sky is darker than it | `--bg`, `--wall`, and an `--exclude` polygon where ground and line are the same dark |
| A repaint turned the whole face white | its point was on the face's own paint | patches over 4000 px are refused and reported |
| Skin and whites came out yellowish under the finish | their red is beyond the look's white and was clipped alone | `CelFilm.paint(c, look, { hue: 1 })` |
| Eye lights and whites greyish beside warm skin | keeping the hue darkened the near-neutral paints by their blue | `CelFilm.paint(c, look, { hue: 1, white })`, the still's own white |
| The set showed through a shut or half-shut eye | the eye was a bay of the skin's outline (the fringe touches the lash), so no skin lay under it | the tracer lays the paint round every named part under it |
| The lash stayed open over a shut eye | it poked out of the eye's group box and belonged to no group | a wider box; list the ungrouped items round each eye |
| A dark strand of hair beside the cheek was cut away | a shade as dark as the line was taken for the outline | only the rim of a dark mass is a wall, as deep as a line is wide; an `--fg` seed on the strand |
| The eye whites were lost in a medium shot | a few hundred pixels in a 100 000-pixel cell were «too small» | `--tones 12 --keep 120` |
| The box's lettering came out as smears | letters 20 px tall are below what the tracing keeps | `--blank`, and type set over the cel |
| The gust's locks read as a comb of thorns | straight, thin, evenly spaced spikes at one angle | curved locks of different widths that overlap, wide at the root |
| The hair crossing the face read as bandages | five parallel bands | three wide locks overlapping into one sheet, on a diagonal |
| The gaps inside both arms and between the legs came out as figure | every hole of the cut was filled | a hole a `--bg` point lies in stays open; seeds with a small radius |
| The head was a block with a shelf's corner on it | black hair on the shelves' black shadows: one flat colour, no edge | `--exclude` round the head, `--add` its outline by hand from a 7× crop with the darks opened up |
| The hair was one flat black | its strokes of light are as dark as a line, so they were one dark mass with the black | `--darktones 3` |
| The hair's strokes vanished in the film all the same | the still's black (L* 11.6) is deeper than the film's print goes (17.7); the strokes (23) sank to three steps above it | the stroke's paint keeps its step above the black the film has (`LIFTED` in `cast/rikucel.js`) |
| Heavy black strokes down the tee's back | the folds are wedges of the shade's dark green, darker than the lightness under which a line is ink | `--inkmax 28` |
| The pockets' stitching was a wide pale band | two lines a pixel apart were joined, and the band's middle is the cloth between them | `--fine` box |
| The insert's hand was another skin than the wide shot's | the wide shot was now the still's paints, the insert the authored ones | the character's authored paints take the still's (`REF` in `cast/riku.js`, as `cast/akane.js`) |
| Re-running an older cel's recipe changed its file | the tracer had gained the paint under named parts since | re-run every recipe after changing the tracer and compare (only the new under-paints may differ), then render the shots that use them before and after |

## Recipes that worked

- **A character's performance per drawing** (the flower in the montage): a table
  `[face x, face y, reach, vertical stretch, expression, face tilt]` per drawing from
  `track` + `face`, and a bounce pattern (big entry, squash, recover, stretch up, settle).
  Squash & stretch the *limbs/rays* only; the face never deforms. Expressions change with
  the drawing (open 'o' on the entry, squint on the squash, open laugh on the stretch).
- **Entry accents:** radial dashes only on a card's first drawing (colour, centre, radii and
  count measured per card); a 7–8 % bigger object on the first drawing only where the
  reference has it (measure; not every card pops).
- **Card words:** the word writes itself as a fast wipe (≈1.5 letters on the first drawing,
  whole by 0.16 s), width/tilt/baseline measured per card.
- **Objects the character sits inside** (letters flying out of a book, a boat, a cup): a
  back and a front layer with the character between them (`order: 'split'`).
- **Writing on paper:** the pen follows the text metrics (`penAt`: width of the written
  prefix + a fraction of the next letter), at the measured letters per second (keys per
  drawing), the forearm leaning from an off-screen elbow.
- **Paper actions** drawing by drawing: tearing along the perforation (square tabs, scraps
  flying up, the lifted page's shadow clipped to the pad, the next blank page under the
  rings), folding a plane (a table of five paper shapes with flaps and creases, mittens at
  the corners), turning a note over in perspective (`noteFlip` on `Motion.quad`; the
  front turns without the answer written on the back).
- **Lettering to match hand-lettering:** pick the closest free font, then measure: width of
  each line, x-height (squash with `sy`), line ratio (per-line letter spacing), stroke
  (felt-tip = a thinned core inside a lighter rim).
- **Miniatures** (the heart gathering every object): redrawn chunkier with fewer pieces, not
  just scaled; pop-in order measured per drawing.
- **The same character in several framings** (girl in the interior, small in the window,
  bigger when she leans in): one puppet with a scale and layers (`layer: 'body' | 'arms'`)
  so a desk can go between torso and forearms.

## Pitfalls met, and their fixes

| Symptom | Cause | Fix |
|---|---|---|
| The '?' ran off the page | the font's second line is relatively wider (1.27× vs 1.21×) | per-line letter spacing keeping the reference's line ratio (`WL.lineSpacings`) |
| Bold, flat text next to a felt-tip reference | `strokeText` over `fillText` only thickens | erode the glyph with a `destination-out` stroke on an offscreen canvas, inside a lighter rim; cache per scale (`getTransform()`) |
| Shaded pieces painted as brown blobs | `shade()` returned `hsla()`, `Paper.marker` parses hex | colour helpers return hex |
| The character sat 47 units too high in every interior | anchor guessed | `box` of the hair on the reference and on our still; move the anchor |
| The flower 17 % too small | reach vs radius assumed | calibrate by tracking our own render |
| Drawings one frame late | `ffmpeg -ss` rounding lands on the next frame | seek at `frame/24 − 0.004` |
| Cuts one frame off, or a sweep of cut times all one frame early | times read off `compare`/`-ss` sheets | cut times from a frame-index scan (`select=between(n,a,b)` or all frames piped raw, diff > 25 between neighbours): the index is the truth |
| Rings and flecks «almost» right but the gate says too clean | vector strokes, softened by the print's spread, thinner than the painted ones | measure widths on a pixel profile; paint annuli with varying width; lower `spread` for line-only shots |
| `track` catches other things | the colour is shared | tighter `--tol`, `--crop`, or a colour unique to the character |
| Rays looked like blobs when short | width kept constant | short rays slimmer too |
| A caught plane drawn over or under the whole flower | one layer | rays in an arc drawn over the plane, the face over everything |
| Waves / tentacles / steam «boiled» | outline re-torn every frame | 2–4 cached replacement drawings swapped on twos |
| A hole looked like a grey ring | a ring polygon filled | `PaperDetail.punch` (torn rim + `destination-out`) |
| Cup, band, tag bulged | `spline` overshoots between long and short segments | `cspline` (centripetal) or a torn polygon for straight paper |
| Blurry sprite | cached at low resolution | sprite `res` ≥ 1.1 × the largest scale it is drawn at |
| Knit screamed at small size | texture alpha tuned at full size | knit alpha 0.1–0.2 on small pieces |
| `review.mjs` flags flashes at 15–16 s | the reference's own 0.25 s colour cards | documented in review.md; a real piece would soften them |
| Subagent worktrees ended up in a commit | `git add -A` with `.claude/worktrees/` present | `.claude/worktrees/` in `.gitignore` |

## Splitting the work across agents

A replica has dozens of elements; parallel agents (Agent tool with `isolation: "worktree"`)
did four groups of montage objects and the exterior shots while the lead did the
choreography.

- **Contract first:** one file per element with a tiny drawer contract
  (`Things.x(g, x, y, s, t, part?)`), shared helpers in a kit file. Agents edit only their
  own files and their rows in the shared tables; the lead owns choreography, the character
  and common kits.
- **Brief:** copy `agent-brief.md` from this folder and fill it in: the user's words (why
  detail matters), setup (`ln -s <repo>/node_modules node_modules` in the worktree), the
  files and the contract, coordinates, tools, rules (deterministic, cut once, look at every
  image, commit but don't push) and the report format (values for the shared tables,
  remaining differences, helper candidates, one-line lessons).
- **Merge by file:** `git checkout <agent-branch> -- <their files>`, then copy their table
  values by hand and verify with `compare`. Never merge a shared file wholesale: their
  version is stale.
- **Harvest the reports:** agents found real lessons (layering by whose white border is on
  top, replacement drawings, two-strip rings, miniatures redrawn chunkier). Move them into
  the skills and promote their good helpers into the style kit (that is how `cspline`,
  `taper`, `curl`, `markerPath`, `punch`, `wordBars`, `sheetMusic` and `mapPaper` reached
  `PaperDetail`).

## Lessons

<!-- date · experiment · one line -->
- 2026-09-24 · what-do-you-love · Whole-frame comparisons hid the lack of craft; the user saw it at once. Crop every element at full resolution.
- 2026-09-24 · what-do-you-love · Pin a moving prop (a paper plane) by three measured points per drawing (an affine map): perspective and banking come for free, where position + angle + scale never matched.
- 2026-09-24 · what-do-you-love · Key a pose at a few drawings but correct the position every drawing with the tracked centre; straight lines between keys lose the arc.
- 2026-09-24 · what-do-you-love · Measure secondary motion before animating it: the head sway assumed for the girl in the window was a perfectly still head in the reference.
- 2026-09-24 · what-do-you-love · A growing dashed trail must anchor its dash pattern to the path's start, or the dashes crawl.
- 2026-09-24 · what-do-you-love · Check the drawing phase once (which frames start a drawing) with frame-to-frame differences decoded without seeking.
- 2026-09-24 · what-do-you-love · After the measured detail pass the user needed to zoom in to see differences; the one thing seen at a glance (the '?' off the page) came from a font metric nobody had measured. Measure text too.
- 2026-09-25 · opus5-riso · The detail gate, round 3 (six card agents, ~10 M tokens, median 18 → see review.md): the order that moved the numbers was (1) the press itself (inks re-measured on flat solids and divided by the paper, solids at full coverage, paper fibres instead of confetti), (2) timing by frame index (cuts, 2-frame repeats, per-frame camera pushes and ring radii), (3) elements from a side-by-side audit, then (4) regional tone: once elements are in, the ink each 45–90 px block gets decides the gate; fit it per block and calibrate against our own render (fit ours, move by the difference, 3–4 passes), adding tone as halftone dots, never as a flat fill.
- 2026-09-25 · opus5-riso · Separate colour from placement before working on a card: remove a smooth colour offset (at ~44 px) and re-score. What remains is placement; what disappears is tone.
- 2026-09-25 · opus5-riso · Grids, contours and blob lists read off the reference are transcription: they live in `private/<card>-data.js` (gitignored, loaded optional) from the first commit, with a described fallback in the committed card. Moving them later leaves them in the git history.
- 2026-09-26 · felt-cats · Replicating a dance: silhouette IoU is the wrong target. Three agents keyed the cats to 0.70–0.75 IoU and the user saw «it looks nothing like it»: a rig without knees can fill a silhouette standing stiff. Measure motion (head bob, weight shift, crouch, paws, steps) with keypoints and fit a rig that can make it (IK legs with knees, paw targets), then check the side by side in motion, not stills.
- 2026-09-26 · felt-cats · A pose model (ViTPose+ AP-10K via transformers, CPU) finds eyes and front paws on upright kittens seen from the front, not hips, knees or backs. Fit the rig per drawing to the keyed mask drawn as 2D capsules (fast in node) plus those keypoints, with limits read off the frames (a seen face looks at the camera, depth and lean near a prior); let hand keys cover what the model can't see, crossfaded in and out.
- 2026-09-26 · felt-cats · A silhouette fit without limits turns figures round, tips heads back and lays bodies down where figures overlap: IoU can't tell front from back.
- 2026-11-14 · pier-pressure · A flat-colour character sheet is replicated by measuring it into vector data, not by redrawing it (`sandbox/2026-11-14-pier-pressure/tools/trace.py`, drawn by `cast/ref.js`): classify each pixel as a flat colour mixed with ink and call it line when the ink share passes a half (thin lines are never pure black: nearest-colour turns them into slivers of the dark fills and they vanish); tell dark fills from lines by thickness; open away anti-aliasing slivers and refill from the nearest colour; run every fill under the ink; trace sub-pixel contours of smoothed masks. Check with a pixel difference at the sheet's own size, then crops at 2×.
- 2026-11-14 · pier-pressure round 10 · «Is it an image or a drawing? Couldn't we turn it into code?»: a replica as traced polygons, ink included, is a copy the user cannot tell from a pasted image. Write the drawing as code (`tools/tocode.py` → `cast/<who>-drawn.js`, run by `cast/drawn.js`): fills as shapes of control points with corners flagged, lines as strokes along the ink's skeleton with their measured width, solid blacks as shapes, everything assigned to a body part by generous regions tested in order. Paint all fills, then all strokes, each inside its part's transform; check every part by turning it (a stroke left on the neighbour shows as a ghost outline).
- 2026-11-14 · pier-pressure round 11 · «The plaster and some details have ended up monochrome»: when measuring line art, three things read as anti-aliasing and vanish unless handled: details in a darker tone of their own colour (find them as ridges of the ink share and as patches holding a little ink clear of every line; give strokes their own colour), thin stripes of a dark colour that is not black, and colours sitting just under a dark/light threshold. And white is two things: cloth and page seen through the figure (list the holes per character after marking every enclosed pure-white region and looking). Cluster the palette per sheet from flat areas only, from the lossless original, and ask for sheets big enough that the smallest detail is three pixels wide.
- 2026-11-14 · pier-pressure round 11 · Rules the sheet-measuring ended on (`tools/measure.py`), each from a visible fault: (1) a pixel matching one of the sheet's colours inside an area thicker than a line is that colour, directly, before any mixing model; (2) the palette is clustered from flat areas, plus colours with a hue that neither a found colour nor a mix of two explains (a three-pixel frame is never flat); (3) near-ink colours never explain a mix, and a dark colour only beside its own fill, or the heart of every line passes for dark grey; (4) a thin stripe of a palette colour is a fill, not a faint line; (5) what is one pixel wide is authored by hand on top (`Drawn.add`), from a 14× zoom with a grid. After every change, render every character and look: a rule that fixed one sheet broke another three times.
- 2026-11-14 · pier-pressure round 20 · «The cut-outs are not right; they lose details and colours»: drawings measured from sheets had only been looked at whole, where they read as right; in crops of the film the fingers had no creases, the plaster was gone and the wheels were discs. A measured drawing is checked against its source the way a replica is against its film, before it is animated: draw every pose from its code at the sheet's own place and size and compare at 4× (`sandbox/2026-11-14-pier-pressure/dev/fidelity/scene.js`, `tools/fidelity.py`; `--worst N` finds the places that differ most by itself, so the check does not depend on knowing where to look), and once more on a coloured ground, where page left white shows. Look at the measuring itself (`tools/look.py`: lines and paint found in a piece of the sheet) before blaming the drawing step.
- 2026-11-14 · pier-pressure round 20 · What measuring flat-colour line art ended on, replacing the round 11 rules (`tools/measure.py`): (1) a line is what is dark and thin (black-tophat of the luminance), whatever its colour, plus whatever is as black as the ink however thick; (2) dark thin paint (a stripe, a star, a frame, the shoe between two laces) is told from line by width (over two pixels somewhere) or by being a dot clear of the ink; (3) cluster each region between lines on its own pixels, never by nearest palette colour, and compare tones by lightness and hue apart (plain RGB distance puts charcoal with navy and olive with brown, nearer than two blotches of one orange); (4) read a paint only where the colour is not changing (a small gradient of the image, away from the lines): where two paints meet with no line between them, and beside every line, the sheet passes through tones that are nobody's paint, and rules about their size or colour (thin, small, a mix of the neighbours) never caught them all, while the slope does at once and still reads the heart of a thin stripe; blotches inside a flat area are then small patches beside their own hue, and join it; (5) the page is the white that reaches the border through white; (6) a stroke keeps its sampled colour unless near black, a ring is a line, a crossing is not a blot. Every rule came from one visible fault and was checked on all six sheets: three of them broke another character first.
- 2026-11-15 · pier-pressure round 32 · «It is not cut properly, again»: the gap between an arm and the body came out as white cloth, because the page was only let in through ways wider than a line and a half, and the way out of that gap (between a hand and the shorts) was two pixels. Let the page in by any way wider than a pixel, and check every drawing ON A COLOURED GROUND, cropped where page hides: beside arms, between legs, inside straps and handles. A comparison with the sheet on white cannot see this fault at all: there, page and white are the same paint.
- 2026-11-15 · pier-pressure round 33 · «What if you ask for the images with a different background colour?»: art that will be cut out must not be made on a ground of a colour the art uses. On white, every white region has to be judged page or paint (rules for the outside, a hand-made list for the closed gaps, and a list forgotten on one sheet cost two rounds). Ask for generated sheets on a flat pure green (or any colour the character lacks), pass it as the pose's `bg`, and the page is simply that colour. And when the user sends a crop of a fault, the fix is checked on THAT crop, same frame, same place, before saying it is fixed.
- 2026-11-15 · pier-pressure round 35 · Sheets on a green ground need no boxes, masks or hole lists: figures are what is not green (largest pieces left to right, loose bits to the nearest), the page is the green, anchors and scale are measured per pose and stored in the drawing (`sandbox/2026-11-14-pier-pressure/tools/green.py`). To put an existing white sheet on green, an «edit» of it redraws it (same poses, other lines) and may be blocked by the generator's filter; a blocked one goes through as a new generation with the sheet as reference. Name generated drawing files after their sheet, never after an older file that is about to be deleted. When pieces of a cut drawing share a paint (a fist against a face), the piece in front is painted last or its outline is lost.
- 2026-11-15 · pier-pressure round 38 · A generator does not keep the ground flat in narrow gaps (inside a strap, behind a collar, between two legs): it comes out darkened or smeared, a blob that is neither the ground's colour nor any paint, and the cut keeps it as a bright fleck. Before measuring, put the ground back: pixels of the ground's hue that are not its colour are ground when they form a blob (they survive a 3 × 3 erosion, or a fleck ≥ 12 px that fills its box); a band one or two pixels wide is a line's soft edge and stays (`tools/green.py` `clean()`). A stray mark of the generator's own (a streak, a speck of another colour) is listed by its box and its colour, nothing else by hand. Check new drawings on a third colour at twice the film's size and **count** the ground's hue on a figure that has none of it: the eye at sheet size passes what a crop does not.
- 2026-11-16 · pier-pressure round 39 · «The colour details need to be improved»: reading flat paints from a soft sheet, never tell a blend from a paint by its SHAPE (thin, small, between two paints, «a mix of its neighbour and the ink»): everything small and thin by right goes with the blends (a glasses' frame, the white disc round a star, a sock's stripes, an eyelet). Read each pixel by what EXPLAINS its colour: seeds where the colour is still; elsewhere a paint seeded nearby, or the mix of two paints that BOTH have seeds nearby, on whichever side of halfway it falls; a still pixel that nothing nearby explains is a paint with no flat pixel (a ridge is never a blend) and becomes a seed with the tone it reaches, mapped afterwards to the paint it is (`sandbox/2026-11-14-pier-pressure/tools/measure.py`). And keep a number for the whole cast (`tools/score.sh`: the share of each sheet off by more than 34 levels) before touching a reading rule: the three crops a user sends are examples, the fault is in every drawing. A better reading makes more and smaller pieces, and every piece the vector stage drops or cannot hold (too small, too thin, a second contour of a component that smoothing split) is a hole the background shows through: count those too (`tools/gaps.py`: ground showing well inside a figure) and make them zero by giving each to its neighbour, never by dropping.
- 2026-11-16 · pier-pressure round 40 · «The bird takes part of the metal with it», «the cut of the trousers is not right», «some are and others are not»: a drawing split into parts by giving each whole shape and line to the part its centre falls in is not split. Build a map of the part of every pixel (a polygon, and where two things interlock, only certain paints inside it), cut the paints along it and cut each line where it passes from one part to another; a part defined by its paint takes the lines along that paint (its outline). Borders follow the thing (a hem is never a level line). What the sheet never drew (the bollard under a bird's feet) is closed with the neighbour's paint and one line, and that is the only thing added. Check every cut pose apart on a third colour: whole, then each part alone (`dev/parts/scene.js`).
- 2026-11-17 · pier-pressure round 59 · «She has 2 pupils», «Milo's pupils stay in his glasses»: a faithful copy of a generated sheet copies the generator's drawing mistakes, and every check that compares the copy with the sheet passes them (58 rounds did). Before a generated sheet is read into code, look at IT for what a person would not draw: count the pupils in every eye (`tools/eyes.py` in pier-pressure does it on the sheet: roundish white regions closed in by lines, blobs of black inside them thicker than a line), the fingers on every hand, and whether an object asked to fly loose took a body part with it (glasses «flying off his nose» came with a pair of eyes in them). Mend the sheet, not the code (`MEND` in `tools/green.py`: shapes in sheet pixels painted before reading), so every later conversion keeps the fix. And measure any new reading rule on the whole cast before keeping it: one that cleaned a mottled plaster cost a quarter of every sheet's fidelity and was taken out.
- 2026-12-09 · i-ran round 25 · A still with effects over the drawing (cross-filter rays and a glow across both eyes) is still traced, with the effect taken out by hand: the irises set from grid measurements (`CelTrace.iris`), the coloured patches repainted (`--repaint`), the stray strokes erased (`--erase`), and the effect itself drawn again by the film (`CelFilm.sparkle` on each eye's light). Each cleanup option is checked on its own report line: one wrong point turned the whole face white, and three others missed because the marks were lines. The recipe lives in `cast/cels/<name>.args`.
- 2026-12-09 · i-ran round 26 · A traced cel moves the way a held cel did: by pieces drawn behind and over it (locks that lift out from under the hair, a sheet of hair across the face) and by a field that moves the hair's outline and is zero over everything that must hold. Before animating a named part, check two things in the data: what lies under it (the set showed through a shut eye, because the eye was a bay of the skin's outline) and what round it is in no group (the lash stayed behind). Both were invisible at rest.
- 2026-12-09 · i-ran round 26 · Replacing one shot's character with a traced one moves the problem to the cut before it: «The gust» landed on the traced Akane and «She turns», the shot before, still ended on the authored one, a different girl in the same place. Render the shots on both sides of every shot that changes, and carry the change back until a cut hides it (here: the turn lands on the cel, and her authored drawings take the still's paints).
- 2026-12-09 · i-ran round 27 · A whole figure in front of a painted set took six passes of the cut before the drawing was worth looking at, and every one was found by looking at the mask, never at the preview: the gaps inside the arms filled, the head a block (black hair on black shadows: the still has no edge there, the outline is given by hand from a crop with the darks opened up), tapes on the shoulder, the walkman's dark face gone. Budget the cut as its own step with its own checks (mask in magenta, outline over 7× crops) and put every decision in the recipe file with its reason.
- 2026-12-09 · i-ran round 27 · The still's values are not the film's: its black is deeper than the film's print reaches, so a detail a few steps above black (strokes of light in black hair) sinks. Measure the detail's step on the still and on the film's frame, and keep the step, not the value.
- 2026-12-09 · i-ran round 28 · Two small figures in a wide still (a carriage, both whole) took five new options of the tracer, and each came from one look at the right picture: the mask (a seed punches a disc, a gap opens the whole patch), a point's sampled colour (the «seat» under a point was hair), the cut over a ground of another colour (the halo), the drawing's printed bounds (the file was sixty times too small under a correct preview). The film then matched the still by moving the set's lens to the still's, never the figures to the set.
- 2026-12-09 · i-ran round 28 · A traced pair needs four things from the shot to stop looking pasted on: the set's light over its paints, its shadow on what it sits on, the vehicle's motion through it on twos, and whatever the story put on it (his headphones on her). All four are drawn from the cel's own data (silhouette, field, coordinates), so none needed a second drawing.
- 2026-12-09 · i-ran round 25 · A character with a target still is traced (`engine/trace.py`), and the trace is checked the way a replica is: the preview beside the still at 4× on the face, then the engine's own render at the still's framing, then the paints sampled in both. The first version read the eyes wrong in three ways the wide view hid (irises merged with the lashes, grey instead of the still's tones, lashes in dashes): judge a trace on its eyes first.
