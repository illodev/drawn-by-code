---
name: style-cel-anime
description: Cel anime style, in testing: the look of a 1990s TV anime drawn in code. A thin warm trace line of one weight at every shot size, flat cel colours with flat skin, heads built on a construction measured on frames of the genre (tall eyes low in a wide round face, a nose of one tick, a lot of hair in pointed strands), hair and cloth that move by changing drawing on twos, backgrounds painted in gouache from a plan in metres, and a film-and-video finish measured on references (pink cast, soft chroma, halation, grain, cross-filter stars). Use it for anime, 90s anime, city pop, shoujo, «vaporwave anime» looks, music videos in that vein, or when working with styles/cel-anime/.
---

# Style · Cel anime

**In testing.** Reference: `sandbox/2026-12-06-i-ran/` (the style test is bars 65–70 of a
videoclip: `review/sheet.jpg`, `segments/gaze.js`; the cast in `cast/`, a whole set in
`sets/konbini.js`). The look was measured on frames the user gave; characters and places
are always our own (never a show's cast, logo or town), and the frames stay out of the repo.

## Code

Four kits, loaded in this order from a scene's `uses` (`trace.js` only where a traced drawing is used):

- `styles/cel-anime/cel.js` → `Cel`: the drawing. `Cel.begin(g, env)` at the top of `draw`.
  Drawings are specs of control points (`[x, y]` smooth, `[x, y, 1]` a corner).
  `Cel.piece(g, { shape, fill, shade: [[spec, colour]…], inside, line, seed })` is one
  piece of cel: outline, flat paint, shade shapes clipped inside it. `Cel.line` (pressed
  and lifted: `taper`, `tip`, `profile`), `Cel.fill`, `Cel.within`, `Cel.mix(a, b, u)` (two
  drawings with the same points: lids, hair), `Cel.move`, `Cel.ellipse`, `Cel.along`.
  `Cel.eye(g, E, state)` draws the genre's eye from a spec (`upper`, `lower`, `iris`,
  `pupil`, `lights`, `lashW`, flicks, crease, brow) with `open`, `look`, `wide`, `rings`,
  `detail` (an extreme close-up: iris fibres, lashes one by one). `Cel.blush`.
  `Cel.optical(z)` when a camera zoom should enlarge the line with the artwork.
- `styles/cel-anime/paint.js` → `CelPaint`: backgrounds in poster colour. A set is a plan
  in metres seen through `camera({ eye, target, f })`, painted once into a `Motion.sprite`:
  `area` (opaque paint whose tone drifts), `grade` (a few steps with soft joins, never a CSS
  gradient), `streaks`, `dab`, `stroke`, `rule` and `lip` (lines painted, not ruled),
  `shadow`, `veil`, `glow`, `tube`, `item` (a small object as its own painting of 3–8
  strokes, through a projected `frame`), `letter` (hand lettering in katakana, a few kanji
  and digits, as strokes). `gouache(g, r)` runs once over a finished background painting,
  inside the sprite's draw function (an edge-keeping smoothing, a weighted Kuwahara of
  radius `r` at the output's scale): at radius 1, the default and the only one in use, it
  softens the painting's pixel-sized edges and keeps its small things. Radius 3 turned
  lettering, spines and price tags into noise and the user rejected it. Never on cels.
- `styles/cel-anime/film.js` → `CelFilm`: the finish, from the scene's `post`:
  `CelFilm.post(ctx, t, env, { look: 'broadcast' | 'tape' | 'print' | 'cel', amount, soft, grain,
  paint, glow, fringe })` (the options multiply the look's measured values; 0 is off, and 1
  is the reference: leave them at 1 unless a shot asks for something else). Softness and
  fringe are 2D-canvas draws on reduced copies of the frame; the colour is taken from a
  softer copy than the luma (a video's chroma is several times softer than its picture),
  and mottle, exposure, grade, glow and grain are one fragment pass, because the headless
  browser's WebGL is software: about 70 ms a frame at 1440 × 1080. Needs WebGL2. Every
  number of a look is within 15 % of its reference (`dev/finish/` in the reference
  experiment holds the test card; what is still outside is listed in the file's header).
  `CelFilm.sparkle(g, x, y, size, t, o)` is the cross-filter star, drawn in the scene.
  `CelFilm.grade(colour, look)` says where a paint lands after the finish and
  `CelFilm.paint(target, look)` gives the paint for a colour sampled from a capture
  (`{ hue: 1 }` as a third argument keeps the hue of a target beyond the look's white: a
  character's skin; `{ hue: 1, white: '#…' }` also names the still's own white, so that its
  near-neutral paints, eye whites and lights, land on the look's white instead of going
  grey beside the skin).

- `styles/cel-anime/trace.js` → `CelTrace` (after `cel.js`): a drawing traced from a target
  still by `engine/trace.py`, kept as a file that registers itself
  (`cast/cels/<name>.js` → `CelTrace.add(name, data)`). It is what a hand-authored drawing
  is (closed specs of flat paint, lines through control points), measured instead of placed
  by eye, and the kit inks it with its own pencil at its own weight.
  `CelTrace.draw(g, name, { x, y, s, at, rot, flip, group, eye, eyes, paint, between, ink,
  only, warp, weight, lines, seed })`:
  - `group: { mouth: { about, sx, sy, dx, dy, rot, alpha, skip, ride } }` moves, fades or
    leaves out a named part (the boxes given to the tracer). `ride`: under a `warp` that
    carries the whole head, the part is moved as one piece by what the field does at its
    `about`, its iris with it (an iris is never warped);
  - `eye: { look, wide, rings, ringT, lightT, line, over }` is the state of the traced
    irises, as `Cel.eye`'s (`line`: the iris's outline as a factor of `Cel.FINE`;
    `over(g, { nm, cx, cy, rx, ry })` paints inside the iris, over its tones and under its
    lights: a reflection);
  - `weight: (line, usual) => factor of Cel.LINE`. The kit inks a traced line at one weight
    (or at its own ratio when it is much heavier than the drawing's usual line). A face a
    few pixels tall in a wide shot is the exception: its lines keep the widths they were
    traced with, or the eye fills with ink (`cast/rikucel.js`, `seat`);
  - `paint: (css) => css` maps every paint. A target still is a finished frame, so its
    colours are targets: pass `(c) => CelFilm.paint(c, look, { hue: 1 })`;
  - `between(g)` draws over the paints and under the ink (a blush's soft patch, a packet's
    lettering set in type);
  - `warp: (x, y) => [x, y]` moves every point of the paints and the lines (hair in a gust,
    a figure's weight going from one leg to the other: `cast/rikucel.js`, `stance`).
    It must be continuous and zero over whatever holds still and over every named group:
    the paints tile the drawing, so a field that jumps opens a gap between two of them;
  - `only: (item) => bool` paints a part of the drawing (a second pass that lays an eye's
    lashes, turned over, where the lids meet: the shut eye).

  `CelTrace.clip`, `CelTrace.box`, `CelTrace.frame` (enter the drawing's coordinates to add
  the genre's marks over it). `CelTrace.regionAt(name, x, y)` is the paint at a point and
  `CelTrace.sides(name, line)` the paints at both sides of a line (which lines are an
  eye's, a fringe's, a prop's: told by what they part, not by a box). `CelTrace.iris(name, eye, { base, shapes: [{ c, o, l }],
  lines: [{ c, p, w }] })` sets an iris's inside by hand, from its centre, when the still's
  own is covered by an effect. The workflow is in the **replicate** skill («Tracing a
  character from a still»); `sandbox/2026-12-06-i-ran/cast/rikucel.js` (a face that reacts)
  and `cast/akanecel.js` (irises set by hand, eyes that open from shut as lid drawings,
  points mapped to the screen for effects) are the examples.

Hands are not in the kit yet: `sandbox/2026-12-06-i-ran/cast/hands.js` → `Hands` holds
each grip as a tracing of its reference (`Hands.EDGE_HOLD`: a flat thing held by its lower
corner, seen from in front; `EDGE_HOLD.corner` is where the thing's corner is in the
tracing, and the prop's place is worked out from it) and `Hands.draw(g, grip, { to, k, turn, flip }, { fill, nail, shadow })`
lays it on a character (`to`: where the wrist goes, `k`: the hand's length in the
character's units over the tracing's). It moves to `styles/cel-anime/` once the user has
approved the hand check sheet.

A character is one file with one global (`cast/akane.js` → `Akane.close(g, x, y, s, state)`):
its specs at the top in its own units (the origin on the eye line), layers `back`, `body`,
`face`, `front`, and a `state` for what changes between drawings. A set gives views (a
camera each) with the marks where the cast stands, and `standins` to see where a head falls.

## Style rules

**The head (three quarters), measured on the user's frames in widths of the near eye (W):**

| | W |
|---|---|
| Near eye: height | 1.16 (taller than wide) |
| Far eye: width · gap between the eyes | 0.65 · 0.63 (the far eye almost on the contour) |
| Under the eye line: nose tick · mouth · chin | 0.7 · 1.05 · 1.45 |
| Top of the hair above the eye line | 3, and well beyond the face on both sides |
| Collar under the chin | 0.55 (a short neck) |

- The jaw is wide, shallow and round, up to an ear that shows. No long diagonal jaw, no
  pointed offset chin.
- **Skin is flat**: no shade on the face or the neck. Shade (one hard-edged tone) is for
  clothes and for the hair's inside; the hair's light is a few long streaks.
- The eye: a thick upper lash tapering to the inner corner with two or three ticks at the
  outer one; no full lower lid, only its outer end; the iris a tall oval cut by the upper
  lid, darker at the top, with a big white light upper left and a small one lower right;
  a crease line above. Boys: the same eye, smaller, a thicker brow, no lash ticks.
- The nose is one tick, the mouth one short line (open: a small shape with the tongue's
  colour), the blush three small slanted dashes.
- Hair is a lot of it: a mass behind, a cap over the forehead whose edge is a fringe of
  pointed strands with the forehead and the brows showing in the gaps, a lock framing the
  far cheek. Only the fringe's edge is inked where the cap lies on the mass.
- **The body is measured too.** Shoulders with their sleeves are 1.0 to 1.4 times as wide
  as the head with its hair; a bare upper arm is about 0.9 W wide, a forearm 0.85 to 1.25 W,
  a wrist 0.75 to 1 W. (A body drawn by eye under a measured head had shoulders 0.84 of the
  head and arms half a W wide: a doll's.)
- **Hands** (skill **hands** first: reference, tracing, the sheet). In this manner a hand
  is about 3 W long, the face from chin to hairline; the fingers are long and slim (0.12 to
  0.18 of their length wide) and taper to a small round tip, the middle one longer than the
  back of the hand; the wrist is two thirds of the knuckles' width. One contour round the
  whole hand, and inside it only the lines between the fingers, a tick at a knuckle, the
  edge where the back of the hand turns into its side and the bone at the wrist. A fingertip is
  a soft round, and a nail is drawn wherever its back shows: a tongue that fills the
  fingertip and reaches its end (0.7 of the finger's width, one and a half times as long as
  wide, a thin rim of finger round it), in a paler paint, with a fine line. The nail is
  seen as its fingertip is: on a finger that curves away it narrows and lies against the
  side its back is turned to, under the ink, and on a folded finger it is a sliver. Skin
  flat in a medium shot, as the face is;
  one hard-edged tone only in a close-up of the hand itself. The fingers' shadow on what
  they hold is one flat darker shape, kept inside the thing.
- **Line**: `Cel.INK` (#33262b, never black), 2.6 in a 1080-high frame at every shot size,
  1.9 for inner lines. Every stroke starts thin and lifts off thin.
- **Motion** is a change of drawing on twos (hits on their own clock: `Song.twos(t, at)`),
  never a drawing slid or bent. Hair in a gust is a second drawing of the same contour with
  its lee side broken into pointed locks that lift at the tip, mixed with the rest drawing
  (`BACK_REST`/`BACK_GUST` in `cast/akane.js`); the tips flutter out of step.
- **The genre's pictures for a feeling** are part of the style: a heart that is hit leaves
  the place for a blush of pastel with soap bubbles and stars (`dreamy` in `gaze.js`), a
  bead of sweat on the hair at the back of the head, the hair jolting for one drawing, a
  star on each eye's light, a face reflected in a pupil.
- **Backgrounds** are paintings: opaque, quiet brushwork, edges that wobble, designed light,
  many small objects each its own little painting, lettering of our own by hand. A
  close-up's background is the same place seen through a long lens: big simple shapes,
  lower contrast, nothing bright on the head's contour.
  A thing in a set is a volume, as the cast is: a bag of snacks has a crimped seal, a belly
  that bulges with a light on it and a foot that folds under, and its print lies on that
  curve (`bagItem` in `sandbox/2026-12-06-i-ran/sets/konbini.js`); a flat face with a zigzag
  top is a piece of cardboard. And a place is stocked the way it really is: a shop's shelf
  holds each product as a run of the same unit side by side with more behind it (`faceShelf`:
  one turned, one pushed back, one taken, one price tag for the run), never one of each
  spaced out like exhibits.
- **Finish**: the look measured on the references the film is held to, and measured again
  when the references change. In i-ran, since round 35, `cel` (the cel as it was scanned:
  black 0.06 and neutral, a cream white 0.955/0.865/0.770, a quarter of the print's grain,
  sharp lines, no glow, no fringe), because the user's target stills are clean scans and
  they asked for «a lot less filter, more like the references». Before it, rounds 11–34 ran
  `print` (an aged print: black lifted to 0.16, white pulled to 0.86/0.73/0.62, soft
  chroma, measured on one frame of a tape): right for that frame, a veil over the film
  once the references were the stills. `broadcast` (a pink video cast) read, with the
  paints of the time, as a 2010s picture; `tape` is for a copy of a copy (its lines need
  3 units or they dissolve). To pick a look, measure flat blocks of the references (the
  darkest and the lightest flat paint, the std inside one fill) and compare with the
  look's black, white and grain. Never stack a second grain or blur in the scene.
- **No rim light on a figure** unless the reference shows one: a pale line laid along a
  back covers the ink line and reads as a halo cut round the figure («The doors», i-ran
  round 35). The stills' figures are a dark line on flat paint, at night too.
- **Colour: paint with the cel paints themselves** and let the finish age them, as a print
  aged real paint. Picking paints through `CelFilm.paint` for one look is a
  pre-compensation that becomes a cast under another: paints chosen against `broadcast`'s
  pink turned every light green-grey under `print`. Check where a paint lands with
  `CelFilm.grade(colour, look)` and the whole frame against the reference with one script
  for both (L* at 1, 50 and 99 %, chroma, the a/b cast of the darkest and lightest 15 %).
  Under `print`, skin `#f6d0c8` lands on `#d49f84`; nothing darker than the look's black
  is any darker on screen.
- **The period's palette (80s–90s, not 2010s)**, measured on the user's frames:
  - shade goes into a warm grey, a dusk brown or a slate blue-grey, never a lavender;
    skies and shadows in violet and lilac, and candy pastels, are what date a picture to
    the 2010s (a period paint map turned 79 lilacs of the sets into slate or dusty rose and
    took a fifth of the chroma off the pastels; oranges and yellows keep theirs);
  - every place has its deepest darks at the print's black: the hollow under each shelf,
    the back of the shelving, dark rental boxes (half of a 90s shop's cases are black),
    a floor a step darker than the goods on it. In the reference the floor and the
    recesses are dark and the goods are light;
  - skin is lighter and pinker than anything it lies on: a counter under a hand is a
    darker wood than the skin, or the hand dissolves into it; dark hair goes near the
    print's black;
  - at dusk, a face turned from the sun goes deep (into a dusk brown), the zenith is a
    deep blue over the warm horizon, and water darkens as it comes nearer (seen steeply it
    gives back little sky). A pale top and pale shade sides flatten an exterior into one
    haze;
  - backgrounds are soft at their edges but keep every small thing: `CelPaint.gouache` at
    radius 1 once on each cached painting, the cels crisp over it, as acetate on a
    poster-colour background. Looseness comes from painting the things as dabs and strokes
    in the first place (`item`, `dab`), never from a filter that erases what was painted.
- **A head in front of a shelf** stands out when the packets beside it are quiet or
  complementary (auburn hair against dark blue packets); saturated orange and green bags
  beside the hair compete with it.
- Forbidden: gradients on cels, shade on the face, a black line, eyes wider than tall,
  a helmet of fringe, perfect ellipses for heads, lavender shade, candy pastels, any
  character or logo of a real show.

## Detail

A cel drawing that is only correct (a contour, a flat fill, five lines) reads as a first
pass: the user's answer to it was «add more detail and watch every smallest detail, so that
it shows the work put in». The bar is countable. Crop each of these at double size before
showing anything:

- [ ] Each eye: the lash tapers, the ticks are there, three lights (big, small, tiny), the
      iris darker on top with its paler crescent below.
- [ ] The face holds the table above (measure it in W on the still); the ear has its inner
      fold; the lower lip is a tick of colour; the blush dashes survive the finish.
- [ ] No line ends blunt; no fill leaks past its line; no shade on skin.
- [ ] **Hair has a structure, not only a contour**: a flow line from the crown to every tip
      of the fringe and a tick beside each tip; a sliver of the darker tone down the side of
      each strand away from the light; every streak of light with a thinner companion;
      strand lines inside the long mass, clipped to it so they move with it; one or two
      loose strands; a lock in front of the shoulder. The fringe's gaps show forehead and
      every lock ends in a point.
- [ ] **Hands**: traced on a reference of the grip, the thing held placed where the
      reference has it, whole arm behind them, nails where a fingertip's back shows and
      turned as their fingers are, as many bands as fingers, their shadow on what they
      hold; approved on the hand check sheet before any render (skill **hands**).
- [ ] **Clothes are cloth**: one shade tone with a hard edge that follows the form, and the
      shadow of whatever lies on them (a collar, a bow, a lock of hair); every opening has
      its two edges (a placket), every button its holes; gathers where cloth is gathered,
      pull folds at armpit and waist, a seam or stitch line on every piece that is sewn.
      The shade is a shape that changes width with the form, never an even band. A piece
      of cloth on a round body (an apron's bib, a pocket, a band) has its outline sampled
      along that round front, never as a chord between the sides, which lays it flat
      through the middle of the body.
- [ ] **One bar for the whole film: the best-finished view.** In i-ran the user singled out
      the walkman close-up (`cast/walkman.js` `hip()`) as «extremely well done compared with
      the others». Next to it, Riku from behind read like another film: a flat shirt with a
      pasted shade patch, sleeves as one flat shape, arms as flat polygons.

      What that view does:
      - The shade edge comes from the 3D body and the light: per height, where
        normal · light crosses a threshold, smoothed along the height.
      - The construction is at real sizes: ribbing, seams with double stitching, hems with
        their thickness, rivets, loops.
      - Everything casts a shadow on what is behind it: the object on the jeans, the hem on
        the belt, the hair on the nape.

      Once one view reaches that level, crop every other drawing of the same character
      beside it at the same pixel scale and bring them up to it.
- [ ] **An extreme close-up is a bigger drawing of less**, never the medium shot enlarged:
      it gets lines of its own (`detail`: the iris's fibres, the lashes one by one, extra
      strands and a few that catch the light).
- [ ] The background behind every shot is the place (never a flat wall), with at least
      eight distinct painted things in any 300 × 300 px of it that is in sight; nothing in
      it touches the head's contour like a tangent. Its things have volume at 3× (no flat
      card standing for a bag, a cup, a box) and are as many as the place really holds
      (shelves in runs of the same product, with depth).
- [ ] **Every shot has a second thing moving** besides its action, drawn, not slid: a blink
      before a look, a ribbon's tails, something the wind carries, a light that flickers.
- [ ] **Effects are drawings too**: a bubble has a rim, the colours along its lower edge and
      two lights; a ring leans and carries a painted light; twinkles open and shut on twos.
      A gradient with white circles is a placeholder.
- [ ] **Clouds are volumes**: every cumulus shows lit lobes, a shade side and a darker base
      inside its edge, all lit from the same side; a pale shape with a scalloped edge is a
      placeholder.
- [ ] **Anything that travels has a way in parts** (fast, slow, a stall), checked on a
      spacing chart (a dot per frame), and a creature is seen from where the camera is, its
      attitude read off its own path.
- [ ] Consecutive drawings of every move, cut from the render as a strip: each is a drawing.

## Style checklist

- [ ] `Cel.begin` first; the finish only in `post`.
- [ ] Skin, whites and the main costume colours checked with `CelFilm.grade` (or sampled on a
      still) against the reference colours.
- [ ] Cuts and hits on the music's measured beats and words.
- [ ] Every held drawing has something alive (a light twinkling on twos, a strand).
- [ ] The effect a shot is about is sized to the shot (a star measured on small highlights
      is a hairline on an eye that fills the frame).

## Lessons

- 2026-12-06 · i-ran · «Your faces are super deformed and unnatural», «they look more like
  a drawing with none of the essence of anime»: the first heads were authored from an idea
  of the genre (a long diagonal jaw, eyes wider than tall, a big nose tick, a helmet of
  fringe, shade on the face), and a comment even claimed «measured against the genre». A
  genre's face is its construction: measure it on the user's frames in units of one feature
  (the table above) before drawing a head, and never write «measured» over a guess.
- 2026-12-06 · i-ran · The user rejected generated model sheets («they come out worse, and
  they have no soul»): with no sheet to replicate, the design basis is the construction
  measured on the user's own frames plus a written design of our own, drawn in code piece
  by piece and judged on full-size crops.
- 2026-12-06 · i-ran · Hair bent sideways as one contour moved 50 px and read as nothing,
  and thin loose strands read as scratches on the background. Wind is a change of
  silhouette: pointed locks that stream and lift.
- 2026-12-06 · i-ran round 2 · «I'd add more detail and watch every smallest detail, so that
  it shows the work put in. The characters are more or less fine, but they can be better»:
  the test passed the first checklist and still read as a first pass, because the checklist
  asked whether things were right, not how much was drawn. The «Detail» list above is now
  countable (what the hair, the cloth, a close-up, a background, an effect must contain).
- 2026-12-06 · i-ran round 2 · Details added without looking read as something else: two fat
  tufts at the crown were horns (one slender strand is hair), a lock 8 units wide hanging
  from under the ear was a stick (a lock is as wide as the ear, an S, a tip cut in two),
  wedges of shade with their tip on the fringe's notches were arrowheads. Every added
  detail gets its own crop and the question «what is this?».
- 2026-12-06 · i-ran round 2 · Two measurements of the finish were wrong for a whole round
  and both made it look cheaper: grain measured over painted backgrounds counted their
  brushwork as noise (inside flat cel fills the reference's grain was 0.6× that, and
  finer), and the glow's reach was measured down a 4:3 picture with its width as the
  height. Measure grain inside flat fills only, write lengths as fractions of the height,
  and re-measure the output with the same script as the reference.
- 2026-12-06 · i-ran round 3 · «Apart from the arm being literally broken, that hand is
  nowhere near well made»: the first hand was built (a palm typed by eye, fingers generated
  from joints and widths, a thumb as a tube) on a forearm that came in from the side while
  the upper arm hung straight down. The user answered with studies of that very grip. The
  hand was then traced on one of them point by point and the arm given an elbow, and it
  read at the first look. A hand is traced, never built; and the body under a measured head
  is measured as well (it had a doll's shoulders and arms until it was checked in W).
- 2026-12-06 · i-ran round 3 · «What is not right now are the fingertips and the nails»: the
  nails were small ovals set back from the tips (stickers) and the tips, traced from a small
  line study with long nails, came out blunt, beaked and hooked. The grip comes from the
  study; fingertips and nails come from the genre's frames (a soft round, a tongue-shaped
  nail that reaches the tip).
- 2026-12-07 · i-ran round 3 · «The nails look at the camera when the fingers should be seen
  in perspective», «the palm sticks out past the box and the hand looks deformed», «the
  little finger looks like a club» and then «is deformed now»: three notes on a hand that
  was already traced. The nails were full tongues on fingers curving away (a nail turns
  with its finger). The box had been put lower and further out than the study's book, so
  two fingers that fold under the book lay on the box and the heel of the hand hung under
  its corner (the thing held is part of the tracing; its place comes from the hand's). And
  the little finger was reshaped by eye when it should have been traced again at 16×. Skill
  **hands** has all three.
- 2026-12-06 · i-ran · A set built in parallel must give every view the film uses something
  to see: the close-up's view was a blank wall until asked for. Give the set agent each
  view's framing of the cast (head size, eye line, which way they face).
- 2026-12-07 · i-ran round 3 · «The bags on the shelf's top board look like a piece of
  cardboard with no dimension, and having only one product per row is odd: on shelves the
  same product is stacked several times in a row.» The set had passed a count of «painted
  things per 300 px» with one flat-faced unit of each product standing apart. A count of
  things is not the place: ask what each thing is made of (a filled bag is a volume) and how
  the place is really kept (a shop faces its shelves in runs), and crop the props beside
  the character's head at 3× as if they were cast: that is where the eye goes next.
- 2026-12-07 · i-ran round 5 · Exteriors (`sandbox/2026-12-06-i-ran/sets/sky.js`,
  `town.js`): build them like an interior, as a plan in metres seen by named cameras and
  painted once into sprites, with the sky as a dome (a view is an azimuth and a focal
  length), so that every shot of the place shows the same clouds and the same houses from
  another side. Split a view's sprite in two where a cel passes through it (a train on a
  bridge), and show windows coming on as a second, lit painting of the same sprite clipped
  to each window's outline, never as rectangles drawn on top (they float over whatever
  hides the house).
- 2026-12-07 · i-ran rounds 5–6 · A cumulus is a lit volume, not a shape with a light laid
  on it. Round 5's cloud (a silhouette in shade, the pile pushed towards the light for the
  body, only the crown lit) came back as «not well made»: flat shapes with a scalloped
  edge. Pile uneven rounds in columns up to a profile, with small rounds on the rims of the
  top ones and on the face of every large one (a cauliflower all over, not only along its
  edge); rasterise the pile as a height field (the nearest round at each pixel, the slopes
  blended where rounds meet); light it point by point with one sun for the whole sky, a
  short shadow test along the light and a darker base; and read the light off in five
  paints with narrow joins (`sky.js` → `cumulus`). Keep the light to the side and above
  even when the sun is behind the camera: lit square on, a cloud has no forms left. A cloud
  near the sun's azimuth is a dark body with a wide warm rim on its sun side. Never shrink
  the rounds to make the light (closed rings: «buns», «eggs»), and no loose scraps beside
  it. Something glowing inside a cloud is laid with the `color` blend through the cloud's
  own sprite as a mask (`Sky.within`): painted on, it flattens the cloud into a green shape.
- 2026-12-07 · i-ran round 5 · Coloured light on a pale sky is painted on (`source-over`):
  screened, a green glow over pink is white. Keep `screen` for lights over dark things.
- 2026-12-07 · i-ran round 5 · `CelPaint.camera().pt` clamps the depth of a point behind
  the camera, which throws it millions of units away: a brush walking that edge hangs the
  page. Clip every polygon to the frame's neighbourhood before painting it and draw long
  lines through `c.seg`. `P.mottle` on a sprite with transparent parts paints its grey on
  the transparency: mottle a spare canvas, mask it with the sprite, lay it with soft-light.
- 2026-12-07 · i-ran round 5 · Painter's order by distance fails along a river: from the
  water a bank's houses are behind its crest and its boats in front of its wall, from the
  land the other way round. Order each bank by which side of its crest the camera is on,
  and test anything drawn live over the sprite (a lamp, a lighthouse) against the bank.
- 2026-12-07 · i-ran rounds 5–6 · A bird as a cel: body, neck and head in one skin (never a
  ball on an ellipse), each wing one piece, a soft coloured line instead of the ink, no
  line at all under about 60 units (far birds are flat shapes with dark tips). See it from
  where the camera is: its elevation is the angle it stands over the camera's eye line
  (`atan((cy − y) / f)`), so in a frame that looks at the horizon birds are seen from the
  side and in three quarters (the M of the wings, a bow head-on, the grey back when one
  banks away), never from underneath. Round 5's birds were staged from below «so that both
  wings show»: they read as paper planes stuck on the sky, and their beat as a wing getting
  shorter and longer. Check the model on a flight sheet before any shot (`dev/gull`: one
  row per way of seeing it, one beat across), under the film finish (the cel paints are
  mixed for it and look blue without). How it flies: skill **animate**, the round 6 lesson.
- 2026-12-07 · i-ran round 6 · «The level of detail falls short» on an exterior painted
  from a plan: the plan puts the right houses in the right places and nothing on them says
  that anyone lives there. A place's detail is what use and weather left on it. List it per
  surface before painting: a flat roof (a rail, washing poles, air conditioners, the tank's
  stand and ladder, puddle stains, a sign on a frame), a wall (floor slabs, balcony screens,
  bedding over the rails, rain streaks under the sills, a name sign), a street (lanes and
  painted words, gratings, bicycles, a post box, a street mirror, awnings, crates), a
  revetment (the high-water mark, drain mouths with their stains, mooring rings, ladders,
  tyres, reeds), water (the clouds' reflections as level smears, wind bands, ripples, foam,
  a glitter path, buoys), the horizon (cranes, a ship). Paint each thing in the plane it
  lies in (a ring on a sloping wall is an ellipse in that wall, never a screen-aligned
  blob) and cast every standing thing's shadow in one multiply fill. A whole set's detail
  pass fits one agent with the file to itself and a contract (views, API, the sprites'
  split and the lit-window stream untouched) that checks full-size crops region by region;
  the lead checks the same crops again before the render.
- 2026-12-07 · i-ran round 7 · «The price cards face the camera», «a stick floating over
  the tomatoes», «this board is floating», «these tomatoes float»: small things on a set
  were laid on the picture instead of put in the place. A card, a tag or a board lies in
  the plane of the thing it belongs to (a stall's cards are parallel to its crate tags and
  go to the same vanishing point: simpler to draw, too) and stands on something (a stick
  at the crate's back rim drawn before the goods; a board on the paving with its foot
  line, its wedge and a contact shadow). What is in a container is drawn in it: far rim,
  contents inset inside the walls, near walls again over them. A long thing parked on a
  street (a bicycle) is turned off the camera's axis, or its two wheels pile up.
- 2026-12-07 · i-ran round 7 · A crowd took four versions («the people and the cat do not
  have the same level of detail or the same tonality and do not fit in», «too polygonal»,
  «it is not good enough that it is done fast», «the arms, the legs, the proportions, the
  clothes, the feet»). What worked (`sandbox/2026-12-06-i-ran/cast/mob.js`, sheet
  `dev/mob`): a figure is a body before it is a drawing. A build in metres measured in
  heads; a pose (a stance with the weight on one leg; a walk whose feet plant and roll,
  knees by two-bone IK from the feet, hips as high as the standing leg allows); projected
  by the SHOT'S OWN CAMERA, so feet are on the set's floor, a far foot is higher and
  smaller and a turned body is narrower. Then dressed: each limb one contour with its own
  profile, arms whole from the shoulder's slope, each garment a tube of rings round the
  body hanging from where it is held (a hem is the near half of a ring), the cut drawn on
  the garment's surface (yoke, pockets, collar band), shoes as solids, hair one dark shape
  per view, ONE hard second tone on the side away from the light, a dark shape on the
  floor. Paint every colour through the set's own light at the figure's place, or the
  crowd has another tonality than the set. A thing that sits (a cat) is rings standing on
  the floor: its lowest ring's near half is the line it meets the floor with, so it cannot
  levitate.
- 2026-12-07 · i-ran round 7 (revised in round 9) · Faces in a crowd: a walker coming at
  the camera with dots for a face is «scary». Staging may hide the face only of a figure
  that does nothing but pass (its back to the camera); whoever REACTS in the shot shows a
  face while they do it (see round 9). Far ones get the genre's crowd face (two dark eyes
  low in a round face, a brow, a tick, a small line) and are checked at their on-screen
  size. The same staging hides hands (pockets, arms in front with what is carried); far
  swinging arms end in a mitt.
- 2026-12-07 · i-ran round 7 · Looking down a street, two figures on one ray from the
  vanishing point cover each other for the whole shot, however far apart they stand: give
  each figure a ray of its own (the screen interval `s·(x ± half width)` about the
  vanishing point), and check every pair, and every pair with the set's lit props, with a
  script at every quarter of a second. Fewer figures with clear gaps beat a full street
  with tangents.
- 2026-12-07 · i-ran round 7 · People are judged first and hardest. Draw them on a model
  sheet at about five times the shot's size against enlargements of the user's reference
  (quarter crops, pass after pass: shoulders, sleeves, shoes, hair), then at the shot's
  sizes under the shot's two lights, and only then in the shot. A version «done fast»
  costs a round each time.
- 2026-12-07 · i-ran round 8 · «The shoulders in general are not well made or integrated»,
  and a cat whose «head comes apart from its body» when it looks up: pieces that are one
  thing share ONE outline. Stroke every outline of them first at twice the line's weight,
  then paint their flats over the strokes with no line: only the line round their union
  is left (`tops()` in `sandbox/2026-12-06-i-ran/cast/mob.js`: a body and its sleeves).
  Inside the shape stay only the seam (from the top of the shoulder in a curve to the
  armpit) and the arm's inner side where it lies on the body. The neck goes UNDER the
  clothes, into a collar that is a ring tilted round it (higher at the nape), and widens
  into shoulders that slope; a bare arm comes out from inside its sleeve. An animal's head
  is one fur with its neck: no line under it, the outline stops where the neck comes out,
  and the neck's top ring follows the head and sits inside it. Any part that moves by its
  own number while its neighbour stays where it was will part from it on some drawing; and
  a limb that swings stays whole on one layer (split in two halves with the body between
  them, its elbow breaks).
- 2026-12-07 · i-ran round 8 · A head turned away («the head of the man seen from the side
  is still wrong», twice) is not built from an egg and a cheek: trace it whole on the
  reference in the head's own units (hair, ear, cheek, jaw, nape, throat: `L34` in
  `cast/mob.js`), check the tracing by drawing its points over the reference, store it
  upright and pivot it at the collar. The neck's top goes with the head and its foot
  stays inside the collar, or a bow swings the neck out of the shirt. Compare with the
  reference at the same head size MEASURED on both (a tracing's unit is not the head's
  height: a side-by-side at the wrong scale condemned a tracing that was right), and when
  dark hair sits on a dark background stretch the reference's darks (levels) to find the
  hair's real edge and its second tone before drawing either.
- 2026-12-07 · i-ran round 8 · «The people walk very robotically»: in a strip of eight
  drawings the torso, arms, hair and skirt were the same drawing eight times; only the
  feet changed. A walk is written from the hips up: the weight goes over the standing
  foot (the body sways 3–4 cm), the pelvis drops on the swinging leg's side and the
  clothes' rings list with it, the shoulders slope and turn against the hips, the body
  is lowest just after a foot lands and highest as the legs pass (capped by what the legs
  reach), an arm swings against its leg and bends as it comes forward, and what hangs
  (hair ends, a hem, a bag, what is carried) follows late (`walk()` in `cast/mob.js`).
  Cadence is speed over stride: near one cycle a second, each walker their own, each with
  their own weight. Judge it on a strip of the twelve drawings of one second, from behind
  and from the front, where EVERYTHING above the feet must change from drawing to
  drawing, then cut each walker out of the shot one cell per drawing.
- 2026-12-07 · i-ran round 9 · «Can't you see that there is no face? Neither he nor she
  has any features or eyes»: one turned head (the reference's lost profile: a cheek, an
  ear, no eye) had been used for every turn from 17° to 126°, so the two figures the shot
  asks us to watch turned and lifted a head with nothing on it. A head has ONE DRAWING
  PER VIEW, chosen by the head's own yaw (`headOf()` in `sandbox/2026-12-06-i-ran/cast/
  mob.js`: back under 29°, lost profile to 64°, profile to 126°, front), all in the same
  units on the same collar anchor. List the views every figure reaches during the shot
  (its heading, plus its turn, at each key of its acting) and look at each of those
  drawings large on the model sheet before rendering the shot: a view with no drawing of
  its own is a faceless head waiting for its frame.
- 2026-12-07 · i-ran round 9 · A profile (`SIDE`, built on the film's own heads because no
  reference shows one): forehead, a brow ridge, a nose of one small point, lips, chin, the
  jaw running up to an ear with two inner lines, nape and throat; the hair is its own
  shape for this view (a fringe in pointed strands past the forehead, a sideburn or a
  lock in front of the ear). The eye in profile is a WEDGE open to the front with the
  iris against its front edge, under a thick tapered lash and a brow; a round eye with
  its iris in the middle is a front eye pasted on the side of a head. Under ~48 px of
  head the iris is one dark shape with its light (`eyeOf()`); shut, the eye is the lash
  alone, curved down, and a blink is the drawing that covers a fast head turn.
- 2026-12-07 · i-ran round 9 · «The neck is odd, he looks hunchbacked»: two causes. A head
  has two pivots: a forward bow is the neck's (the head's drawing turns about the
  collar), lifting the face is the head's (about the top of the neck, a quarter of it
  given to the neck); lifting about the collar swings the skull back like a lid. And a
  torso that leans forward (`stoop`) on a figure seen from behind shows its back as a
  dome with the head hanging in front: someone who reads at a stall stands straight and
  bows the head. Bare shoulders under a wide neckline stay inside the garment's outline,
  and the neck's two lines continue down their slope.
- 2026-12-07 · i-ran round 9 · A reaction is written once, as a function of its progress
  (`Mob.ACT.boy(k)`, `.girl(k)`: turn, lift, lids), and both the shot and the model sheet
  call it: the sheet then shows exactly the drawings the shot will hold (start, the one
  in between, end), not poses made up for the sheet.
- 2026-12-07 · i-ran round 10 · A coloured light that passes OUTSIDE a window (an aurora,
  a neon) tints the room's figures by a share only (0.25–0.35 of what the window's glass
  takes), or a white cat becomes a green cat and the figure stops belonging to the room.
  And look at what a window frames as a whole: two round things side by side in it (a
  tank and a lamp) read as a face looking in.
- 2026-12-07 · i-ran round 10 · A wide shot and its insert are two cameras on ONE staging
  in the set's metres: where the figure stands, where its hand is, which tape it touches.
  Write the place once and let both cuts draw it (`segments/shop.js`: `finger(t)`,
  `armAt(t)`); the insert's camera then says by itself what it sees (skill **hands**,
  step 0). A figure seen from behind hides what is in front of its chest: stand it beside
  the thing it handles, not in front of it, when the wide shot has to show the action.
- 2026-12-07 · i-ran round 10 · «The hand has turned out extremely well. What is quite
  mediocre is the body and the clothes»: the protagonist from behind was the crowd's
  figure in his colours. A protagonist is never drawn with the crowd's kit; from behind he
  is a drawing of his own on the same skeleton (`sandbox/2026-12-06-i-ran/cast/
  rikuback.js` on `Mob.rig`), so his weight, head and arms still agree. Clothes are what
  he wears (a tee tucked in and blousing over a belt, jeans with yoke, back pockets, seat
  seam and loops), not tubes. Shade is ONE tone in shapes that follow the form (wide under
  a raised arm, pinched at the small of the back, under the seat, between the legs,
  tapering down each leg), never an even band down every side; folds are few and placed
  where cloth bends (the pull from a raised arm, the knees, the blouse). An arm reaching
  forward goes behind the back's side at the armpit: draw it before the torso and give the
  side a short line into the armpit. An elbow is one contour with its forearm, inked only
  on its point side, with a crease; a closed cap reads as a doll's joint. Headphones round
  the neck read from behind by their cups over the shoulders beside the neck, the band
  from hinge to hinge above a collar that stays visible; a pale band on the collar reads
  as a necklace with pendants.
- 2026-12-07 · i-ran round 11 · «A deeper problem is the drawing and colour style:
  everything you make looks more and more like an anime from 2010–2020, when the style is
  the 80s–90s.» Measured, not argued: the user's convenience-store frame against ours with
  one script showed what made ours modern. Lavender and violet in the skies and the shade,
  candy pastels, a picture far too light (in the shop L* 21–36 at the darkest 1 % and 68–76
  at the median, where the reference has 18 and 42), and every crisp little mark of a
  digital background where the reference's are loose gouache.
  And a technical cast: the paints had been picked through the broadcast look's pink, and
  under an aged print that pre-compensation turned every light green-grey. The fix, in
  order: the print finish measured on the frame, the cel paints themselves under it, a
  period paint map over every set (lilac to slate or dusty rose, pastels down a fifth), the
  darks of every place down to the print's black, skin lighter than what it lies on, the
  gouache filter on the cached backgrounds, and the dusk exteriors' shade sides and zenith
  deepened (rules under «The period's palette»). Show each step as before | now | the
  reference, measured: the user approved the direction on the first sheet.
- 2026-12-07 · i-ran round 11 · «The clothes have no volume»: the apron's bib, pocket and
  band were outlined with chords between the clerk's sides, so they lay flat across the
  middle of a round body. Sample every edge of a piece of cloth along the body's front
  (`apronIn` in `sandbox/2026-12-06-i-ran/cast/clerk.js`) and give it one hard-edged shade
  where it turns away, a shade under each thing that stands off it (the bib's edges, the
  pocket, the waistband) and the gathers where it bunches.
- 2026-12-07 · i-ran round 12 · «I think the filter being so strong has wiped out a lot of
  small details»: the gouache filter at radius 3 (2 on close views) turned the video shop's
  spines into coloured noise, the avenue's small print and price tags into smears and the
  town's window bars and wires into nothing. That is the very detail the user asks for in
  every round. A filter over a finished painting only takes away; compare it in full-size
  crops at several strengths (off, 1, half, full) on the busiest parts of every set before
  choosing, and keep the weakest that does the job. Radius 1 kept them all.
- 2026-12-08 · i-ran round 13 · A figure rebuilt from scratch by an agent, from a brief that gave it the best view as the bar, brought back three faults this skill already names: a sleeve with its own outline stuck on the body («the sleeve isn't integrated with the shirt»); a bare arm ending in a rounded stump inside its sleeve («it looks as if the arm doesn't connect to the body»); a collar that is only its front half («it doesn't go round the whole shirt»). A bar says how good; it doesn't say how things join. Give the agent this skill's lessons to read before it draws, and check every ring and every edge all the way round: the collar was passed on a 2× crop of its front.
- 2026-12-08 · i-ran · A face as a vision in the night sky (the 90s «harmony» postcard) has to be light, not a drawing pasted on the sky: the cel drawn whole read as floating eyeballs. Draw the close-up into a scratch canvas, map its values through a gradient (black → night blue → lilac → near white), fade it radially from the eyes, keep the skin as a key at about 0.7 of the face so it does not dissolve, and lay it on with `screen` and a little blur inside the gap between the eaves, stars through it and in the irises; the figure in front gets a directional rim towards the light, never an outline all round (that reads as a sticker).
- 2026-12-08 · i-ran round 24 · A close-up cut in from a wide keeps the wide's place behind the figure: the same set (no figures) seen through a longer lens from the same side, out of focus, with the point behind the subject's head put behind their head in the close-up (draw the set into a scratch canvas, scale it about 2–2.5× about that point, blur ~10 px, keep the window inside the set's frame). The sharp wide pasted behind a close-up puts the subject's own light (her column) off to one side, so it reads as a second one, and the sharp horizon reads as a backdrop (verse2.js `softBack`).
- 2026-12-08 · i-ran round 24 · After the film finish (pink cast, soft chroma, grain), small props are told apart by value, not by colour: the chroma softening merges two small things of different hues but equal value into one smudge. Give a small prop a value step against what is behind it, a light casing on a dark street or a dark cord on a light pavement, and check the crop after the finish, not on the raw canvas.
- 2026-12-08 · i-ran round 24 · A prop that falls away from a camera above it (the walkman dropping from the sky to the street) has to pass within about a metre of the lens, at a sixth of the frame or more, for its first few drawings. Then it shrinks to a fleck as a fall away from the lens does. Passing at two metres it was never more than 50 px and never read. Bring whatever trails it (the headphones on their lead) into frame with it, at a fraction of its distance, or the trail is cut off by the frame's edge (Walkman.fall, Air.fall).
- 2026-12-08 · i-ran round 24 · Coloured light on a figure (an aurora's green, a neon's pink) multiplies each paint by the light's colour (`u·(1−a) + u·(light/255)·a`); it is never a mix towards the light's colour. A mix lifts the darks towards the light: his black hair came out mint green and both skins went sickly. A multiply keeps the darks dark and lets the light paints take the tint, as cel painters did by switching to a tinted palette, not by washing over the cel.
- 2026-12-09 · i-ran round 25 · When a target still exists for a character's pose, trace it (`engine/trace.py` → `CelTrace`), never redraw it by eye: after twenty rounds of hand-placed specs the user still called the characters the worst part of the film («what is worst are the characters, that is why the references»), and the first traced close-up landed on the target in one pass. A character authored by eye came out flat for reasons a trace gets for free: the hair's light bands, the shade shapes under the chin and on the cloth, the folds, the off-model face. A traced cel is animated the way the period animated a held cel: named parts (eyes, mouth, blush) scaled about their own anchors, the irises' state, the whole cel jumping for two drawings, the genre's marks drawn over it. Each further pose needs its own still.
- 2026-12-09 · i-ran round 25 · A traced close-up serves every shot that frames the same drawing: the eyes shot uses it whole and the rings shot uses one of its eyes at 2.6× (`AkaneCel.eye('eyeR')` gives the measured iris, pupil and lights, so the rings, the reflection in the pupil and the cross-filter stars sit on the drawing's own geometry). Traced paints are vectors and the line keeps its one weight, so the enlargement holds. What a mixed sequence shows at once is the hand-authored figure in the shot before it: trace the neighbours next.
- 2026-12-09 · i-ran round 27 · A held cel of a standing figure comes alive with one field over it, built like the body: the pelvis over the standing foot and tipped, the shoulders tipped the other way, the head leaning about the nape a few drawings later, nothing round the hand that rests on the shelf. Each term is a smooth share of the height, so paints and ink bend together and no gap opens; the still's pose is the middle of the move.
- 2026-12-09 · i-ran round 28 · One line weight at every shot size holds for a body and fails in a face 60 px wide: at 2.6 the lash, the iris's outline and the lines between fingers closed up, and the still's small face read as a dark blot in the film. A traced line inside a small face keeps its traced ratio (down to 0.42 of the kit's line), a hand's lines stop at 1.2, the body keeps the one weight. Check a wide shot's face and hands at 3× beside the still before the whole frame.
- 2026-12-09 · i-ran round 28 · A figure laid on a painted set reads as a sticker until the set answers it: a flat shadow of its own silhouette on the bench (multiplied, soft, clipped to the bench), the set's passing light on its paints, the set's motion through it. The still had all three; the first frame with only the cel had none.
- 2026-12-09 · i-ran round 29 · A scene's coloured light on a traced cel takes half the share it has on the rig's figures: the stills' skin is lighter and yellower than the authored paints, and a curtain of the aurora going by at the full share (0.45) left both faces olive for four drawings. At 0.2 the skin takes a mint cast and stays skin (`tintOf` in `segments/chorus3.js`). Look at the frame where the light is strongest, not at the shot's first.
- 2026-12-09 · i-ran round 29 · A shot whose still shows heads against the sky keeps its horizon across the figures' middles, whatever the figures' own perspective says: with the horizon solved from their feet and heights (the top quarter of the frame) the shot became a high-angle view of cloud, and the aurora's far curtains, laid out in shares of the frame, lay under the horizon like sheets of glass. An effect laid out in frame shares has to be looked at again every time a view's horizon moves.
- 2026-12-09 · i-ran round 27 · When a target still is the film's own frame redrawn, its figure goes where the still has it (scale 1080 / the still's height) and stands on the film's set as on the still's: check the two places where figure and set meet (the hand at the row beside the upright, the feet or the frame's bottom edge) on the film's frame, not on the still.
- 2026-12-09 · i-ran round 27 · Tracing one shot of a character changes the shots round it: the insert that follows «The video shop» showed a hand in another skin. Both characters' authored paints are now the stills' (`REF` in `cast/riku.js` and `cast/akane.js`), and before and after frames of every other shot of that character are looked at when they change.
- 2026-12-09 · i-ran round 26 · Hair that streams in a gust is not a row of points: each lock leaves the mass going down, turns out with the wind and lifts at the tip; it is wide at the root, the locks have different widths and lengths and overlap, and a couple of thin wisps run among them. Straight spikes of one width at one angle read as a comb of thorns; five parallel locks across a face read as bandages (three wide ones overlapping into one sheet on a diagonal read as hair).
- 2026-12-09 · i-ran round 26 · A character's paints are set once, as targets measured on the reference and asked of the film's look (`CelFilm.paint(target, 'print', { hue: 1, white })`), in the character's own module: authored drawings and traced cels then land on the same colours, and a new reference changes one table (`REF` in `cast/akane.js`).
- 2026-12-09 · i-ran round 25 · A target still printed warmer than the film's look has paints beyond the look's white (skin red 241 against a white of 218). Clipped channel by channel the skin lost its red alone and read grey-yellow beside the still (`#f1a982` → `#d8a982`); brought towards the black point whole it keeps its hue (`#d79c77`). `CelFilm.paint(c, look, { hue: 1 })`, for characters only: a set's lights are left as they were.
- 2026-12-09 · i-ran round 25 · A colour measured on a finished frame is a target, not a paint: traced paints go through `CelFilm.paint(c, look)` and then land within a few levels of the still under the finish (skin `#e79b68` → `#d79f6c`, shirt `#7a7941` → `#716e3f`; the gap that stays is the look's own white, lower than the still's). Painted straight, the finish cast them twice: the hair went green and the skin grey.
- 2026-12-09 · i-ran round 30 · A paint darker than the look's black cannot be reached, and clipped channel by channel it changes hue: navy strokes in black hair kept only their blue above the print's black and read violet, and a pupil sank into its iris. Such a paint keeps most of its step above the black (the still's black to the print's, both measured), so what was lighter than black on the still is lighter than black on film, in the same hue.
- 2026-12-09 · i-ran round 30 · A traced cel is judged on the ground it will stand on. Its edge carries a few pixels of the still's set; on a pale test ground they do not show, and on a dark set they are an outline round the hair.

- 2026-12-09 · i-ran round 31 · A cold light washed evenly over a cel greys its darks: the lashes, the pupils and black hair went grey-violet under the beam and the face lost its drawing. Scale the wash by each paint's own lightness (a fifth of it on a paint as dark as ink, all of it from mid tones up), so the light is read on the skin and the whites and the blacks stay black.
- 2026-12-09 · i-ran round 31 · Eyes opening are drawings of the lid, not a scale of the eye: shut (the upper lash turned over along the lower lid), just parted, a third, two thirds, open, each held two frames, and the lights shimmer only once open. Lay the five side by side on a sheet before the shot (`dev/akane-lids/scene.js`): hatch stripes in a thickened lash and a sliver of white beside the half-open eye were both seen there, not in the shot.

- 2026-12-10 · i-ran round 35 · «We are going to reduce the filter a lot, so that it is more like the ChatGPT references»: the finish had been measured on one frame of a tape in round 11 and never again, while the film's references became twelve clean stills in round 25. A finish belongs to its references: when they change, measure it again on them (flat blocks: darkest paint, lightest paint, the std inside a fill) before anything else, because every paint in the film is judged through it. The change itself is cheap when every paint is a target asked of the look (`CelFilm.paint(target, look)`): the look's name changed in one pass and the characters kept their colours.
- 2026-12-10 · i-ran round 35 · A traced cel played larger than it was drawn (the pair of a wide still, 1.9 times, for a medium shot) needs three things, each found by cropping the frame: its line weight scaled with it (`weight`), or the regions part beside a thin line and the ground shows as a pale gap; the still's own light taken off it (the rim paints of a dusk sky mapped back to the hair's and the cloth's, `rim: false`); and its lines of colour held to the set's dark with the hair, or a set's light turns them into a pale edge. It stays an enlargement: the folds are coarse and the hands simple. A medium shot wants a still drawn at that size.
- 2026-12-10 · i-ran round 35 · «The only thing that came out well were the faces you copied»: after ten rounds of both, the user accepts a character only where it is a traced drawing, and calls every shot still played by the rig deformed (a narrow chest, arms without volume, a head too big on a long neck), in walks and runs most of all. A rig is not improved into a drawing. Ask for a reference of each view the film needs (a turnaround, a walk and a run in profile, each pose of a medium shot) before staging shots on it, and count the shots without a reference as not done.
- 2026-12-10 · i-ran round 35 · «Transparent streets», «cats that float»: what a viewer calls transparent is a veil or a hairline (paint at alpha under 1 over something else, a bicycle drawn as thin strokes, a capsule machine's globe as a tint), and what floats is a thing whose support the camera does not show (a cat on a lap seen from behind) or misses by centimetres (a cat 5 cm over a wall's cap). Props are solid pieces with their own paint; glass is drawn as glass (a reflection and an edge over what is behind it); and a thing sits on something that is in the picture.
- 2026-12-10 · i-ran round 35 · «When they run they look bugged»: on twos, everything that touches in a shot counts its drawings from the same frame. A runner's legs counted from one bar and the camera from another were one frame apart: the set jumped on the frames the figure held and the figure caught up on the next, the ground sliding a whole drawing's worth under a planted foot twelve times a second. And a walk the camera follows goes on ones, as its pan does (the classical rule): held for two frames over a painting that slides on every frame, the planted foot slides with it and comes back. Checks at 12 frames a second are blind to both: look at consecutive frames with the ground aligned, and scan the film for parts of the picture that move on alternate frames (`sandbox/2026-12-06-i-ran/dev/clocks.py`).
- 2026-12-10 · i-ran round 35 · «Reduce the filter a lot, so that it is more like the references»: a finish is compared with its references as a distribution, not at its ends. The look's black and white already sat on the stills' (their brightest and darkest 0.3 % against the film's), and the film was still pale beside them: 0.6 of their Lab chroma, mid tones ten L\* lighter, a fifth of their edge energy. Taking the softening out added 15–20 % of edges, so it was not blur; a saturation gain in the look brought the day sets near and broke the night, painted for saturation 1 (chroma 32 → 52 against the night still's 32), while the traced figures did not move (`CelFilm.paint` inverts the look). What is left is paint: each set's palette and how much is drawn in it. Measure L\* percentiles, chroma and edge energy of the same frame in every version beside its still before touching the look (`sandbox/2026-12-06-i-ran/dev/finish-test/`), and correct the set whose still it is, region by region.
- 2026-12-10 · i-ran round 36 · **A reference still is the standard a shot is held to, never the shot.** The user made a still for every shot and the round traced each one whole into a plate (`sandbox/2026-12-06-i-ran/tools/plate.py`, `cast/plate.js`: the grain comes off, a segmentation model cuts the figures, the background is painted in behind them, every layer is traced into stacked flat shapes clipped to its outline, a recipe beside the plate keeps the command; the shot photographs the plate and moves its layers as cels). 113 shots came out within a few levels of their stills, and the user's verdict on the film was «copying the landscape has made everything lose its life… The references were to know how it had to look, not to copy it as it is». A painting under a camera has no parallax and no perspective when the camera travels, nothing in its set lives, and a walk is a held pose that slides. What the plate tool is for is the part that had worked a round earlier («the only thing that came out well were the faces you copied»): a still's **figures**, traced at two to four times their size and played in a set that is drawn and animated in code. The set takes the still's colour, light and level of detail as its standard, by measure, and stays code.
- 2026-12-10 · i-ran round 36 · A tracer of flat shapes fails a painted frame in three ways, each found by nine agents at once and each fixed in the tool, not in the shots. **What has no edge has nothing to trace**: a sky's gradient comes out as one flat colour or as bands, an aurora and a lamp's glow as lumps; measure every shape against its flat colour and against the still's smooth field (the picture blurred, edges left out) and paint it from the field where that is much the closer, one field per stretch no edge crosses (seven sky plates: mean abs diff 3.3–12.8 → 2.1–3.2). **A line one pixel wide is grain to a strong pre-filter** (two bilateral passes at colour sigma 28 and 22 erased every mouth, lash and wire): filter gently (sigma 11) and trace figures at twice their size. **A traced shape with a hole in it is painted with the even-odd rule**, every shape takes a hairline of its own colour (two antialiased neighbours show the shape under them as a thin line), and a part is split off along an ink line, never across flat skin.
- 2026-12-10 · i-ran round 36 · The grain of a finish is matched band by band, not by one std: the references' grain is strongest at the pixel (luma std 0.9 of 255 under sigma 0.7, 0.35 by sigma 5) and the film's first setting, with the same overall std, was the opposite and read as blotches on every sky (`tools/platenoise.py`, on the calm blocks of the picture). A plate's finish adds only that grain: no grade (the still is the target), and almost no blur (the trace has already softened the lines).
- 2026-12-10 · i-ran round 36 · **A plate's edges and its darks are checked by number before any shot is judged** (the outer 2 px of each side and the darkest 2 % of the frame, drawn flat at zoom 1 with the finish, against the still). Five faults sat there until agents tripped on them. A smooth field laid as a pattern fades into nothing over its last half cell (a pattern ends in transparency): a dark rim 2–5 px wide and 40 levels down on the left and top; the grid takes one more cell all round, a copy of its outer one. Generated stills carry a darker line 1–3 px wide along some edges and a trace widens it: a plate's shot is drawn 4 px larger about the frame's middle, as a telecine overscans. A layer that ends inside the raster's last pixel (its size times the raster's scale is not whole) leaves a half-transparent line: the line before it goes under it. A finish that maps the film's ink to black clips every colour darker than ink (space read (27, 24, 31) for the still's (16, 22, 21)): for a plate the grade is an identity. And a stacked trace needs no hairline against seams: stroking every shape with its own colour fattened every thin line (three in four of the pixels it changed were further from the still). Faces under about 100 px wide go in layers of their own traced at four times their size, whatever the plate weighs: at the figures' setting they keep their irises and lose the lashes, the mouth and the jaw.
- 2026-12-10 · i-ran rounds 37–38 · **A still's character in a set drawn in code** (what a reference still is for, after round 36): `tools/plate.py @plates/NNN.args --figures cast/stills/NNN.js` writes the figure alone, `Plate.cel(g, id, names, { at, to, s, paint: 'cel' })` places it where the rig's figure stood, and its paints go backwards through the finish so they land on the still's (check a few patches by number). Its cut is not the plate's: 1 px inside the model's edge (`--figures-cut`), and the pieces of the still's set the model took with it come out by polygon (`--figures-sub`: plain, with `@x,y` «only what is unlike the paint at that point», with `!x,y` «only what is like the paint at that point», the point anywhere on the still). **A fragment's place is found by colour inside the cut, never guessed** (a script that marks the cut's pixels near the set's paint, looked at as an overlay): two guessed polygons took a piece of his shirt and chopped his hair. A figure that is small on its still (a wide shot: 300 px tall) is cut on an enlarged crop (`--mask-zoom x,y,w,h,4`): the model's cut at the still's own size carried the shelf beside him. **Look at it first on `dev/rigcheck/scene.js`** (a flat ground of a colour no figure has): a poster behind the hair, a shelf beside a knee and the set seen under an arm all hid in the shot, where the film's set resembled the still's.
- 2026-12-11 · i-ran round 38 · **A still's figure moves by its own points** (the user on round 37, where a hinge at the belt pulsed on every beat and a rig figure ran in: «the character animation is terrible… every frame counts»). `Plate.rig(id, name, { cell, blur, weights })` paints named weight fields over the figure (a value or a ramp per region, region over region, then smoothed) and the layer option `pose: { rig, steps, key, extra }` redraws the traced shapes with every point displaced: steps `{ w, turn, at }`, `{ w, move }`, `{ w, scale, at }` in order (the can about the mouth, the head about the neck, the chest up and wider). No part is cut out, so there is no seam. What it taught: (1) **the still's own drawing is the key pose**: moves start or end on it, and it is what holds; (2) **what rests on something is 0, what hangs rides**: a forearm on a knee, a hand on the ground or in a pocket stay; an arm that hangs and the bag in its hand go up with the shoulder; (3) a hand and what it holds are one rigid region (skill **hands**), and **a region is wider than the limb it moves**, or the outline tears where the region's edge crosses it; (4) **amplitude is set in the frame, not in the still**: a breath of 2.6 px on a figure 300 px tall was 40 identical drawings; a fortieth of his height (8.5 px) reads, and a medium shot takes 9 px, and the whole body answers a move (a head that tips back on a chest that does not rise is a cut-out); (5) **a breath is not the beat**: 145 pulses a minute is a shiver; breaths of 1.05–1.6 s, each its own length and depth, filling in two fifths and emptying over the rest; (6) **an action, not a wobble**: a shot of a still needs one thing that happens and can be told in a sentence (his eyes are shut, he breathes in, his head comes up, his eyes open on the third beat); (7) shut eyes are a drawn line over a covered socket (`Plate.lids(eye, k)`: the skin from above the crease to below the lower lid, then one lash line fullest toward the outer corner with two lashes there), never the open eye squashed: the first version left a ring, and the second a pale oval, because the patch's skin was typed in from the still and came out 4–9 levels off the paint beside it: the patch takes the figure's own paint at a point of plain skin (`skin: { at: [x, y] }`), 0 levels by measure; (8) how far a move may go is found on the pose check: the head and the can tip 5° clean, at 8° a piece of the still's set came out at his elbow. A walk, a run, a turn or sitting down cannot be made this way: they need their drawings. Every pose a shot uses is on `dev/rigcheck/scene.js` and is looked at whole before the shot is rendered.
- 2026-12-11 · i-ran round 38 · **The author's own look at every frame was not enough: a hostile critic with no stake found fourteen faults, and looking again after its list found five more.** An Opus agent given only the rendered frames, the references and «find what is wrong» (not the method, not what had been fixed) returned a ranked list with a crop for each; every item was then checked on frames or by number before anything was touched (two were the still's own drawing, two were its measurements failing: optical flow on flat paint reads no motion where the points moved 12 px). What the list and the second look fixed, each a rule: **a thing that touches the ground has its contact shadow ON the contact**, placed on a measuring grid over the pose check (the sole's line, the knuckles): 3–6 px under the soles read as a figure hovering over its shadow in every one of 80 frames; **a drop needs its fall** (the cut onto a can already lying in the tray showed nothing: the tray empty for three frames, the can coming down on ones, the hit half a beat after the cut, then the hop and the rock on twos) **and a shot ends when its action has** (the tray's shot lost a beat of a can lying still, and the next shot gained it); **a prop drawn in code that a still also draws is the still's prop** (the tray's can took the blue foot and white ring of the can in his hand, a lid with its rim, recess and tab, rings that are half-ellipses, and the trace line: without ends and a line it was a pale cushion behind the flap); **a cut the tool undoes says nothing**: `tools/plate.py` filled «small holes» after applying `--figures-sub`, so a gap between a chin, a can and a collar (200 px of the still's set) was cut and put back, twice, with no message: pinholes are filled before the cuts and only crumbs under 24 px after, and every cut is looked at on the pose check, where the first honoured cut showed its box had also bitten the can (the can's blue is the panel's: the polygon runs along the can's lower line).
- 2026-12-11 · i-ran round 38 · **A set is not brought to its stills by a tone over the whole frame** (round 37 did it with a least-squares 3 × 4 matrix, and the user found the background worse than before). The differences are per object (a sky that is blue where the still's is violet, a machine lit green-white where the still's is warm cream), and no one matrix moves both: the least-squares fit bought its lower error by pulling everything toward grey (the spread of lightness on one shot fell from 47 to 34, the top lights from 92 to 77), and a fit of the distributions instead came out as the identity with less contrast. The finish has no tone. What is measurably another colour on the stills is repainted in the set, object by object, from patches read off the stills (the machine's lit panels `#e7d1b3` and what its light puts round it `#cdb294`), and the rest of the painting stays as it was approved. Before a new look goes to the user, put it beside the last approved one at full size, not only beside the reference: greyer and flatter than both was visible at a glance.
