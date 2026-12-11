# Reviews · i-ran

Each round: what was seen (automatic and by eye), what was changed and what lesson comes out.
Lessons that apply to other videos go up to the matching skill (see review/SKILL.md).

## Before round 1 · how the film is made

The user asked for a 1990s anime videoclip for «I Ran (So Far Away)» with four stills of the
look (a girl among piles of video tapes with heavy chroma fringes and cross-filter stars, a
girl in pink dungarees on a pastel street, a green-haired girl with headphones, a painted
suburb). Asked whether the cast's model sheets should be generated as images, the user
answered: «Right now I reject doing it with ElevenLabs precisely because it comes out worse,
and they have no soul. The way we did it with Tom Petty is the right path.» So everything
is drawn in code, and nothing paid is used. The other answers: the story that follows the
lyric as it is («Aurora»), the whole song (5:04), 4:3.

The song was measured before anything was drawn (`song.js`, `tools/`): the band is not on a
click, so every bar's downbeat is its measured second, and the sung words have their own
times from a local speech model. The film's timeline is the song's.

## Round 1 (user, during the character work) · the faces

Shown the first close-ups of the two characters, the user sent three frames of a 1990s TV
anime (a girl in three quarters holding a book, the same girl from the front shouting, a
wink with her hands on her hips) and wrote: «Your faces are super deformed and unnatural»
and «They look more like a drawing with none of the essence of anime».

What was wrong, seen against those frames:

- **The proportions were guessed.** A long diagonal jaw with a long offset chin, eyes wider
  than tall, a large nose tick, a full helmet of fringe, a long neck. A comment in the code
  even said «measured against the genre» when nothing had been measured.
- **The finish was a vector cartoon's**, not a cel's: shade shapes on the face and the neck,
  a heavy even lash, a jagged band of light across the hair.

What was done: the construction was measured on the three frames, in widths of the near eye
(W), and both heads were rebuilt on it from nothing.

| Measure (three-quarter view) | In near-eye widths |
|---|---|
| Near eye, height | 1.16 (taller than wide) |
| Far eye, width; gap between the eyes | 0.65; 0.63 (the far eye almost on the contour) |
| Nose tick, mouth, chin under the eye line | 0.7, 1.05, 1.45 |
| Top of the hair above the eye line | 3 (and well beyond the face on both sides) |
| Collar under the chin | 0.55 (a short neck) |

And the manner: a wide, shallow, round jaw up to a visible ear; flat skin with no shade on
the face or the neck; a thick upper lash that tapers to the inner corner, with two or three
ticks at the outer one; the iris a tall oval cut by the upper lid, a big white light upper
left and a small one lower right; a nose of one tick and a mouth of one short line; the
blush as three small dashes; a fringe of pointed strands with the forehead and the brows
showing in the gaps; hair lights as a few long streaks.

The frames give proportions and manner only: Akane and Riku are our own designs (brief).

**Lesson** (→ `style-cel-anime`, `new-style`): a genre's face is its construction. Measure
it on the user's frames before drawing a head, in units of one feature, and never write
«measured» over a number that was not.

## Round 1 (auto) · the style test, bars 65–70 (107.08–115.25 s)

Four shots: the gust, her eyes, his face, the rings; with the convenience store painted by
the set agent and the `broadcast` finish. Seen on stills at full size, on crops at double
size and on strips of consecutive drawings cut from the render:

- **The gust did not read.** The long hair was one contour bent sideways: it moved 50 px as
  a smooth curtain and nobody would call it wind; the loose strands added to help were hair
  lines crossing the shelves like scratches. Redrawn as the genre draws it: a second
  drawing of the same contour with its lee side broken into three pointed locks that stream
  out and lift at the tip, mixed with the rest drawing by the gust's strength (up in three
  drawings, held fluttering half a second, dying away), one strand down each lock.
- **Riku stood against a blank wall**: the set's view behind him had nothing in it yet. The
  set agent painted the shop window with the night street and the sale poster seen from
  behind. The street lamp landed exactly on the top of his hair like a bulb: he was moved so
  his hair covers it.
- **The hit had no picture of its own.** On the second «eyes» the shop now goes away behind
  a blush of pink with soap bubbles drifting up and stars, the genre's own picture for it.
- **His neck was long** (the collar 0.75 W under the chin): the body raised to 0.55 W.
- **The star on her eye was invisible**: sized as the references' small highlights (a ray
  0.07–0.10 of the height, 0.005 thick), it was a hairline on an eye that fills the frame.
  One on each eye's light, three times the size and thicker.
- **The rings were only flat bands.** Riku is now in her pupil, caught, and sinking as the
  rings go out, and stars are born on the rings and ride out with them. The first version
  of the stars put one on bare skin outside the rings: they are now born on the rings.
- Smaller ones: a striped rib collar (a leftover shade shape), a bead of sweat that read as
  an earring beside the ear (moved to the hair at the back of the head, where the genre
  puts it), a first hair silhouette for Riku that read as a gear (regular spikes: fewer
  tufts, irregular).

- **The skin was orange.** The paints had been chosen by eye before the finish existed:
  her skin `#f7d3c0` landed on `#ffbba2` under the `broadcast` look, against `#ffc0b8` on
  the references. Skin, and the mint of her dress (which came out grey-green, `#c8ccb4`),
  are now the paints `CelFilm.paint` gives for the reference colours.
- **The shelf beside her head competed with it**: saturated orange and green bags next to
  auburn hair. That bay now carries quiet dark blue packets, and the hair stands out.
- Known and left for the film: the finish's glow is weaker than on the references and its
  chroma sharper (the finish agent's measurements); the set's magazine rack, clock and
  small life are not painted yet, and its 'aisle' view is not used in the test.

`review.mjs`: no errors; the flat frames it reports are the black leader of the stretches
not drawn yet, and the large jumps are the hit (111.04 s) and the rings.

**Lessons** (→ `style-cel-anime`): hair in the wind is a change of drawing (the silhouette
breaks into pointed locks), not a contour bent; a close-up's background is the same place
seen through a long lens, and a light in it must not sit on the head's contour; an effect
measured on small highlights is scaled to the shot it is used in.

## Round 2 (user) · more detail, everywhere

Shown the style test, the user wrote: «I think we're not doing badly; I'd add more detail
and watch every smallest detail, so that it shows the work put in. The characters are more
or less fine, but they can be better.»

So nothing was redesigned: the construction, the palette and the four shots stay, and every
part went back for a second pass with a list. The round was split: the set and the finish
returned to their agents, a new agent took Riku, and the lead took Akane and the four shots.

**Akane** (`cast/akane.js`), each change judged on a crop at double size:

- The hair had a contour, a fringe and five lines. It now has a structure: flow lines from
  the crown down to each tip of the fringe and a tick beside each tip, a sliver of the
  darker tone down the side of each strand away from the light, a thinner companion under
  each streak of light, strand lines inside the long hair (clipped to it, so they follow it
  in the gust), one slender strand that will not lie down at the crown, and a lock that
  falls forward over the near shoulder and takes the wind.
- In the extreme close-ups (`detail`) the fringe is a bigger drawing of less, so it gets
  its own extra lines and a few strands that catch the light.
- A third, tiny light in each eye; the ear's inner fold; the lower lip as a tick of colour;
  blush dashes wide enough to survive the finish's soft chroma.
- The dress is cloth now: the collar's shadow and the bow's on it, the placket's two edges,
  buttons with their holes and a shade, pin tucks either side, gathers at the puffed
  sleeves and above the cuffs, pull folds at the armpits and the waist, stitching round the
  collar, a bow with a fold in each loop and notched tails that take the wind.

Three things added in that pass were wrong on the first look and were redrawn:

- Two fat tufts at the crown read as **horns**. One slender strand reads as hair.
- The lock over the shoulder was a strip 8 units wide hanging from under the ear: a
  **stick**. A lock is as wide as the ear, falls in an S and ends in a tip cut in two.
- Wedges of the darker tone above each notch of the fringe, with their tip on the notch,
  read as **arrowheads** stuck in the hair. The slivers down the strands' sides do that job.

**The four shots** (`segments/gaze.js`):

- The gust shuts her eyes for two drawings before they come up to him, and it brings nine
  petals in from the street: small pieces of cel that tumble (each drawing shows them at
  another angle, sometimes edge-on), some behind her and some in front. The set gets the
  gust too (`o.gust`), for whatever hangs in the shop.
- The background of the hit was a gradient with white circles. The bubbles now carry the
  colours a bubble has along its lower rim and a second small light; there are lights out
  of focus far behind, and painted four-pointed twinkles that open and shut on twos, each
  on its own count.
- The rings were perfect ellipses, all upright. Each now leans a little its own way and
  the lean changes with the drawings; every band has a pale line just inside its edge, as a
  painted band does; more stars ride out on them, with small twinkles between.

**Riku** (`cast/riku.js`, a second agent with a written list): he read as a child. He is 17
now: the eyes about as tall as wide with a smaller iris cut by the lid, heavier brows close
above them, the chin 0.11 W lower with a hint of an angle at the jaw, a neck half the
face's width and shoulders wider than the head with its hair. The hair is overlapping tufts
with 14 inner lines, five dark undersides and a light broken into ten blades; the ear, the
mouth's three states, a flat oval of colour under the blush dashes; a ribbed collar, seams,
folds and one shade tone on the T-shirt, the gull as a print that takes the cloth's shade;
the headphones as an object (steel band, hinges, foam with pores, the lead). The struck
drawing has its own pictures: the iris draws in, the lights quiver, three ticks by the head.
In her pupil he is drawn on a sheet of his own and laid in once, so he reads as one cel.

Seen at integration and fixed by the lead:

- **The T-shirt landed khaki** (`#8d7446`): its olive had been chosen by eye. It is now the
  paint that lands olive under the finish.
- **The sleeves read as puffed**: a hem that curls in under the arm with ticks above it is
  a gathered sleeve. A T-shirt's sleeve hangs open, wider than the arm, with a plain hem.
- **At the hit the push-in cut the strand at his crown** on the frame's edge. The zoom is
  now about a point near the top of his head.

**The set** (`sets/konbini.js`, `paint.js`, its agent, with a countable bar: eight painted
things in any 300 × 300 px in sight). Every product has a label of its own (lettering, a
picture, a price burst, a barcode), no two facings alike. The shop got what a shop has: an
aisle sign on wires, a clock at 21:47, a help-wanted notice with tear-off tabs, a fire
extinguisher, a clip strip of packets, sale tags on strings, a convex mirror, a vent, a
smoke detector; the fridges their gaskets, handles, mist and price rails. Behind Riku the
street is a street (signs, a noodle shop with a customer, a drinks machine with a bicycle,
a crossing, a manhole, wires) and the magazine rack stands in front of him with lettered
mastheads. It lives: the hangers turn with the gust, a tube stutters, moths circle the lamp.

**The finish** (`film.js`, its agent). Re-measured against the references, two of its
numbers had been wrong: the grain was 1.8× too strong and too coarse (it had been measured
over painted backgrounds, whose brushwork counted as noise) and the veil round whites a
third of the reference's (its reach had been measured down a 4:3 picture with the width as
the height). Colour is now taken from a softer copy than the luma, as a video's is. Every
number of the `broadcast` look is within 15 % of the reference; the paints land where they
did.

**The kit** (`cel.js`): a straight stroke arrived as its two ends and was drawn entirely at
the width of its tips, a hairline. That is why the blush dashes, the nose tick and every
straight side of an outline were thinner than the rest. Strokes are now given points along
their length.

`review.mjs`: see `review/auto.md` (the flat frames are the black leader of the stretches
not drawn yet; the large jumps are the cuts, the hit and the rings).

**Lessons** (→ `style-cel-anime`): the detail bar is countable (what the hair, the cloth, a
close-up, a background and an effect must contain); every added detail gets its own crop and
the question «what is this?»; grain is measured inside flat fills; a second pass with a
written list per part, given back to the agent that made the part, raises all of them at
once without redesigning any.

Proposed for the next round, not done: **hands** (she holds the packet she was reading, he
holds a magazine). The hands skill asks for a reference for every grip and a hand check
sheet approved by the user before any render, so none were drawn here.

## Round 3 (user) · hands: traced on a reference, on an arm with an elbow

The user, on the style test: «As for what we have so far, I like it quite a lot». On the
hands proposed at the end of round 2: «Find the hand references yourself and show me the
sheet». While they were being looked for, the user sent eight frames of hands from 1990s TV
anime (two hands meeting over a heart, two clasped between sailor sleeves, a hand carrying
a binder at the hip, a ring being slipped onto a finger, an open hand reaching up, a hand
raised to the chest, two wringing a cloth, two reaching until the fingertips touch).

On the first drawing of Akane's hand, seen while it was still being worked on: «Apart from
the arm being literally broken, that hand is nowhere near well made». They then sent four
sheets of studies of grips: hands holding books, cups and a ruler; a sheet of hand poses;
hands holding a phone; hands holding cards.

**What was wrong**

- The hand was built, not copied: a palm typed by eye, fingers generated from joints and
  widths, a thumb as a tube. The grip was read off the binder frame (the thumb on the near
  face, every finger hidden behind the thing), so no finger showed at all: a mitten.
- The arm had no elbow. The upper arm hung straight down from the sleeve while the forearm
  came in from the right at 40°, towards a point well outside the upper arm.
- Found while measuring for the hands: the body had been drawn by eye under a measured
  head. Shoulders with their sleeves were 0.84 of the head with its hair (the user's
  frames: 1.0 to 1.4) and the arms half a W wide (frames: a wrist 0.75 to 1 W, a forearm
  0.85 to 1.25 W).

**What was done**

- The body is set under the head at the measured size (`BODY` in `cast/akane.js`: scale
  1.075 instead of 0.88, the neck's base kept in place) and the arms and sleeves widened.
- The grip was chosen again from what a camera in front of a reader sees: whoever reads a
  thing holds it with the thumb on the face they read, so we see the backs of the fingers
  across the far face. Its reference is the user's study of hands holding a book (the
  right-hand hand of the lower book), which is a left hand seen from in front: index on
  top, thumb up and hidden.
- The hand is that study traced point by point in the image's own pixels (contour, the
  lines between the fingers, the knuckle ticks, the edge where the back turns into the
  side, the wrist's bone), kept as data and carried onto her at her size:
  `Hands.EDGE_HOLD` and `Hands.draw` in `cast/hands.js`. Her hand is 3 W long, the face
  from chin to hairline. Nails where the fingertips' backs show; the fingers' shadow on the
  box as one flat tone.
- The arm: when she holds, the upper arm goes a little outwards to an elbow just under the
  frame (`ARM_NEAR_HOLD`) and the forearm, traced with the hand, comes back up across it.
- She holds a box of strawberry biscuits («イチゴ ビスケット», a label of our own), by its
  right edge, in front of her chest.
- `engine/reference.mjs grid`: a box of an image enlarged under a grid labelled in the
  image's pixels, for reading a drawing's points off a reference.
- The hand check sheet: `dev/handcheck/scene.js` (0 s: the gust's proposed framing on the
  set, without the finish; 1 s: the hand at three times the size) and
  `dev/handcheck/hands.png`. The references are kept out of the repo; the user was shown the
  sheet with the study beside it.

**Looking** (the skill's questions, answered on the sheet)

1. Piece by piece against the study: the index on top and lifted, the middle finger the
   longest and pointing down-left, ring and little curled under it, the knuckles' row at
   the right, the side of the hand down to the wrist, the bone, the forearm to the lower
   right; the thumb hidden, as there. Yes.
2. A left hand: the palm faces the box's edge and the hand points at us and up, so the
   thumb is up and the index on top. Yes.
3. Four fingers, each whole to its tip. Yes.
4. One skin: the paint is one flat union laid first, the ink the study's own lines laid
   after; one contour round the hand, none round a piece. Yes.
5. The hand is as long as her face from chin to hairline (254 px against 255 at the shot's
   size) and the box is about 12 × 13 cm against it. Yes.
6. «A hand holding a box» at first glance, at the shot's size and at 3×. Yes.
7. The arm from the shoulder: sleeve, upper arm, the forearm crossing in front of it
   towards one elbow under the frame. Yes, though the elbow itself is never seen.

What still reads less well: the elbow is out of frame, so the bend is implied; the thumb
is hidden (as in the study), so the grip rests on the fingers alone; the upper arm is wide
beside so slim a wrist; the ring and little fingers' nails are specks at the shot's size.

**Waiting for the user** (nothing with a hand in it is rendered before they approve the
sheet, and `segments/gaze.js` is untouched)

- The hand and the arm.
- The gust framed a little wider, so that the box and the wrist stay inside the frame
  through the push-in: `Akane.close(g, 880, 415, 1.75, …)` instead of `(880, 470, 2.15)`.
- The body's correction changes how she looks in a shot the user liked; it is on the sheet
  for that reason. The committed render is still round 2's (the old body, no hand).
- Not drawn yet: Riku's two hands on the magazine («the second look»: the open-book study
  of the same sheet, this grip and its mirror) and the hands of the solo and of verse 3
  (the user's eight frames are their references). Each gets its row on the sheet when its
  shot is built. «Her back» (her hands behind her) has to hand over to the box.

**The user, on the sheet:** «What is not right now are the fingertips and the nails».
Only those were changed. The study the hand is traced on is a small line drawing whose
fingers end in long pointed nails; traced at that size, the index ended blunt, the middle
finger in a beak and the ring finger in a hook, and the nails had been added as small ovals
set back from the tips, which read as stickers. On the user's anime frames (the ring being
slipped on, the binder) a fingertip is a soft round and the nail is a tongue that fills its
back and reaches its end: 0.7 of the finger's width, about one and a half times as long as
wide, a thin rim of finger round it, a fine line, a paler paint. The four tips were redrawn
as soft rounds (the index tapering to its tip, the ring finger's tip clear of the little
finger) and the nails are now that tongue, built from the fingertip's end and direction
(`tongue` in `cast/hands.js`), the ring finger's kept inside its finger where the little
finger lies over it. Shown again with the two frames beside the fingertips at 6×.

**The user, on that sheet:** «The nails look at the camera when the fingers should be seen
in perspective. The little finger looks like a club.» Then, on the correction while it was
being worked on: «Better now, but the palm of the hand sticks out past the box and the
hand looks deformed», and «And the little finger is deformed now». Three things, each
looked up again on the study instead of being reshaped by eye:

- **The nails.** The four were full tongues facing us, on fingers that curve away. Each is
  now seen as its finger is: the index almost facing us, lying against its upper side;
  the middle finger's in three quarters; the ring and little fingers', which are folded,
  slivers on their outer side. A nail is cut by its finger's paint shape and laid under the
  ink, so the finger's contour is its edge on that side.
- **The box was in the wrong place.** In the study the hand holds the book by its lower
  corner: the index and the middle finger lie on its face, the ring and little fingers fold
  under its bottom edge, and the heel of the hand is below them. The box had been put 25 px
  of the study lower and 10 further out, so the folded fingers lay on its face and the heel
  hung under its corner as a lump. The tracing now carries the thing's corner
  (`EDGE_HOLD.corner`) and the box's place is worked out from the hand's (`boxAt` in
  `cast/akane.js`); the hold was raised a little so that the box covers the ends of the
  bow's tails and clears the button under it (both were tangent).
- **The little finger.** First fused to the heel with no inner side (the club); then slimmed
  by eye, with a corner on its inner side and a second line under it that read as one finger
  too many (the deformed one). Traced again at 16×: one smooth line along its top, down
  its folded part, round the tip, up the inner side and on into the fold where its pad
  meets the palm; its folded part as wide as the ring finger's.

The sheet's second view now shows the box and the whole hand at three times the size.
The skill's questions again on it: the hand matches the study piece by piece and the box
is where the book is; four bands for four fingers; each tip a soft round with its nail
turned as the finger is; one skin; «a hand holding a box by its corner» at the shot's
size. What still reads less well: the two folded fingers are small at the shot's size and
their nails are specks; the thumb is hidden, as in the study; the elbow is out of frame.

**The user, on the corrected sheet:** «Yes to both, render the test with the hand»: the
hand and the arm are approved, and so are the box of biscuits and the wider framing of the
gust. The hold went into the shot (`segments/gaze.js`: `Akane.close(g, 880, 415, 1.75,
{ …, hold: 'box' })`; `scene.js` loads `cast/hands.js`): her eyes now come up from the box
she holds, and the hand and the box are one held cel while the hair, the petals and her
eyes move. The brief's rows «Her back» (she is reading the box, not standing with her
hands behind her) and «The gust» say so.

**The user, on the set behind her:** «By the way, the bags on the shelf's top board
(especially) look like a piece of cardboard with no dimension, and having only one product
per row is odd: on shelves the same product is normally stacked several times in a row.»

- What was wrong: every product stood once (twice at most) with air round it, like
  exhibits, and a bag was the kit's flat face: a rectangle with a zigzag top.
- What was done (`sets/konbini.js`, by a parallel agent; the lead looked at every shelf at
  2–3× before and after): `bagItem` paints a filled pillow bag (a belly between a crimped,
  serrated seal and a rounded foot, pinched corners, the print laid on the curve, shade and
  a streak of light glazed over it; the slump and the creases differ from unit to unit) and
  `hangItem` the clear bags on the pegs; `faceShelf` stocks a shelf as runs of one product
  side by side, with rows behind going into the shelf's shade, cups and bowls in piles of
  two, one unit turned, one pushed back, now and then one taken, and one price tag for the
  run. Seven products were added so that neighbouring bays differ. The fridge, the far wall,
  the magazine rack and the view behind Riku are untouched.
- What still reads less well: seen at an angle, the back rows of the leftmost run show
  beside its front bags, so that label reads in pieces; the bowls and cups keep the kit's
  faceted rims, which show at 3×.

**The test, rendered again** (bars 65–70, with the hand and the restocked shelves):
`review.mjs` reports no errors (`review/auto.md`; the flat frames are the black leader of
the stretches nobody has drawn yet). Looked at: the contact sheet, the gust at six moments,
the hand at the end of the push-in with the finish (the wrist stays in frame), the shelf
beside her head at 2×.

**Lessons** (→ `hands`, `style-cel-anime`, `animate`): a set is stocked the way the place
is kept and its things are volumes, held to the cast's bar where they stand beside a head.
A hand is traced on a reference of its grip,
never built from a formula; the grip comes from the study, the fingertips and nails from
the genre's own frames; the arm is checked whole from the shoulder (one elbow, where
the two axes meet); from in front of a reader the fingers show, not the thumb; in a line
style «one skin» is one contour round the whole hand over one flat paint; the body under a
measured head is measured as well. The thing held is part of the tracing: its edges are
read off the reference and its place worked out from the hand's. A nail turns with its
finger. A part that reads badly is traced again at a larger size, never reshaped by eye;
a folded finger is one smooth outline that runs on into the fold of the palm.


## Round 4 (user) · the style test is approved; the animatic of the whole song, by stretches

The user, on the test rendered with the hand: «That works for me; carry on with the animatic
of the whole song, by stretches». And on the first stretch: «Stretch 1 works for me, carry on
with the rest».

**What the animatic is.** The film as a storyboard reel, in the film's own frame and on the
song's clock: boards in pencil on paper, three flat tones and the few colours the story
turns on (the green of her light, the orange of his headphones, her auburn hair, the
magenta the aurora adds), with each shot's number, name, section, bar and time burnt in
(`segments/board.js`). It is for rhythm and comprehension, so it is rough on purpose: the
figures are jointed mannequins with bones of fixed length (an elbow only bends forwards, a
knee only backwards), and hands are mitts: every real grip goes through the hand check
sheet before its final shot. The four finished shots of the test sit inside it as they are
(a second belongs to the segment that starts last among those that hold it).

**Made in seven stretches**, one file each (`segments/b1…b7`), on a shared kit: the places
and props that more than one stretch stages are drawn once (`segments/places.js`: the
covered avenue down it and from the side, the store's front, roofs, wires, the bridge, the
train, the level crossing, the baseball ground, the aurora, the beam, the walkman, the
cat), so that they are the same drawing in every board.

**Stretch 1, the drumless opening (0–41.9 s), nine boards.** There is no beat before bar
25, so the boards are cut on what the track does, in seconds (`Song.INTRO`: the shimmers,
the guitar's calls, the held tones, the bass, the swell, the fill). The brief had these
rows in bars and a bar off (its «24 s» was not inside its «bars 15–18»): the rows are now
in seconds, «The counter» gave «The door bell» its own board and «PLAY» gave «Headphones
on» its own, and the drone ends where the first shimmer starts. Looked at on stills of
every board and on strips pulled from the rendered stretch (the counter, the door, the
headphones); fixed on the way: the street's fronts were lower than the people walking past
them (a figure is checked against a doorway), the lit shops of the avenue read as blank
panels (a warm fill and two shelf lines), the tape he picks was a row above his finger,
and the arms going up to the headphones crossed over his chest (seen from the front the
arms come towards the camera, so they are foreshortened). One thing is by eye: the gulls
cry from 8.5 s, where the calls start, but each call's own second is not measured.

**The user, with six more stretches being boarded:** «One thing: isn't it better to work on
the real animation? I say it so as not to spend tokens building things twice».

It is. What an animatic keeps for the film is its cuts and its staging, and here the script
already has both, bar by bar; what it draws (mannequins, rough places) is drawn again for
real. The six stretches being boarded in parallel were stopped before any of them had
delivered a board. Stretch 1's boards stay where they are, as the opening's placeholder,
until its real shots replace them, and the label (number, name, section, bar, time) stays
on every work-in-progress render. From here on each stretch is blocked on the real sets
with the real cast: the layout is the first pass of the final shots, not a drawing apart.

**Lessons** (→ `animate`): when a song fixes the timeline and the script is timed to the
bar, a separate animatic of the whole film is the film drawn twice: block each stretch on
the real thing instead. And before fanning work out to parallel agents, say what of it
will be kept and what thrown away: the user saw the cost before the lead did.

## Round 5 (auto) · the opening for real: the falling star, gulls, the town (0–18.5 s)

The first three boards are replaced by their shots (`segments/open.js`; the boards' file
now starts at 18.5 s). They are the film's first exteriors, so the round is mostly the
manner of an exterior, on the same footing as the store: a plan in metres, cameras, paint.

**The sky** (`sets/sky.js`) is a dome at dusk, measured on the user's pastel street still
(a pink horizon, lilac above, the sun low down the river): a view is an azimuth and a
focal length, so the three shots look at the same sky from three sides and their clouds
are the same clouds, drifting. **The town** (`sets/town.js`) is one plan seen by three
cameras: the river and its levees, the railway's viaduct and red truss bridge, rows of
houses with tiled roofs, aerials, poles and wires, a bath house's chimney, boats under the
banks, far hills, a cape with its lighthouse. Each view is painted once into a sprite; for
the shot with the train there are two (what the train passes in front of, what passes in
front of the train) and the train is a cel between them. Windows that come on are a second,
lit painting of the same sprite shown through each window's own outline. **The gulls**
(`cast/gull.js`) are a paper model turned by its heading and its bank and seen from below.

**Looked at** on stills of each shot's start, key moment and end, on crops at full size of
every element, and on strips pulled from the rendered stretch (the light's fall and
landing, the calls, the train's crossing). `review.mjs`: no errors; the flat frames at 0 s
are the fade in from black. **Fixed on the way:**

- *Clouds.* Piles of rounds each shaded on its own read as «animals lying down»; the same
  piles with the light as a shrunken copy of every round read as buns, with a closed ring
  wherever three shrunken rounds left a gap. A cumulus is now one silhouette in shade, the
  body is the whole pile pushed towards the light, the light is only the crown (the top
  rounds of every column, never shrunk), the edge is broken by small rounds on each top
  round's rim, and loose scraps are gone (a plain oval beside a cloud reads as a pill).
- *The green light* was a white spark: a glow screened over a pale sky goes to white. It is
  painted on now (a soft green, a pale core, a tapering trail, sparks let go behind it), it
  passes behind the near cloud, which lights up from inside, and where it comes down behind
  the roofs a shaft of light goes up for half a second and the air stays green.
- *The gull close to us* was a toy: a ball of a head on an ellipse, each wing two outlined
  panels, hatched feathers, a heavy black line. Body, neck and head are one skin now (the
  outline of a lathe, whichever way it is turned), a wing is one piece, the line is a soft
  violet and only on birds larger than 60 units, and the callers are staged from below so
  that both wings show. Five close birds in four seconds crossed each other: three come
  close, on the first, third and fifth call, and two answer from further off.
- *Painter's order from the river.* Seen from the water, a bank's houses and cars were
  painted over its revetment, its boats under it, and its lamps and the lighthouse glowed
  through the grass: things behind a bank are painted before its crest and the boats after
  its wall, and a light drawn live over the painting is first tested against the bank.
- *The bridge in the water* was two bands of rusty stains: it is the truss upside down,
  member by member, in slivers lying level.
- *Grass, trees, ridges.* Patches of grass as ovals read as lily pads (now long flat
  streaks, blades and flowers near us); trees were flat blobs (now boughs: a dark with a
  broken edge, the body towards the light, leaves in the light on the upper rim); the
  ridge's end tiles were balls.

**Open.** The roofs under «The falling star» are two plain apartment blocks: enough for
a shot that is nine tenths sky, thin if a later shot stays on them. Each call's own second
is still by ear (8.5 s, then +0.85, +1.7, +2.6, +3.35).

**Lessons** (→ `style-cel-anime`): an exterior is a plan, cameras and sprites like an
interior, plus a sky that is a dome; a cloud is one mass with one light; coloured light on
a pale sky is painted, not screened; from the water, paint each bank in its own order and
test live lights against it; a bird is one skin, lineless when small, seen from below.

## Round 6 (user) · the opening again: the clouds, the star's way, the birds' flight, more detail

The user, on the three shots of round 5:

> «There are things that don't look well made to me, such as the clouds, the movement of
> the star or the movement of the birds, and besides that the level of detail falls short.»

**What was wrong, looked at again with that in mind**

- *The clouds* were a silhouette in shade with the pile pushed towards the light and a lit
  crown: flat pale shapes with a scalloped edge. Nothing inside them said where the light
  came from, and with the sun behind the camera (the first shot) there was no form at all.
- *The star* slid down one arc at an even speed (about 300 px a second for four seconds):
  a dot moving along a curve. Nothing happened to it on the way.
- *The birds* were drawn as seen from underneath in a frame that looks at the horizon, so
  they read as paper planes stuck on the sky and a wingbeat was a wing getting shorter and
  longer; the wheel was circles at an even speed and the callers crossed in straight lines.
- *Detail.* The town was painted at the level of a layout: plain apartment blocks, bare
  streets and banks, water with a few glints. Nothing in it had been used by anybody.

**What changed**

- *Clouds as volumes* (`sets/sky.js` → `cumulus`). The pile of rounds (columns up to a
  profile, small rounds on the rims of the top ones and now on the face of every large one)
  is rasterised as a height field and lit point by point: one sun for the whole sky, a
  short shadow test along the light, a darker base; the light is read off in five paints
  with narrow joins. The light is kept to the side and above even when the sun is behind
  us. Clouds near the sun are dark bodies with a wide warm rim. New rows of small cumulus
  far off, and the first stars high on the side away from the sun (they twinkle on twos).
- *The star's way, in four parts* (`segments/open.js`). It streaks in from the top right
  like a meteor and goes into a cloud; the cloud lights up from inside (a flash, then a
  light that wanders through it, laid with the `color` blend through the cloud's own
  sprite so that its forms stay) and holds it for a second; it comes out under the cloud
  small and slow and floats down like a feather (a slide, a stall, a slide back, a stall);
  and it drops behind the roofs, where a thin shaft stands up for half a second and its
  light stays over the houses, breathing. Its way was judged on a spacing chart
  (`dev/star`: a dot per frame over the shot's own picture) before rendering: the first
  try's swings were smaller than its drift and gave a staircase, not a feather.
- *Flight* (`cast/gull.js`, `segments/open.js`). A bird is seen from as far below as it
  stands over the camera's eye line and no further, so the wheel shows bows, the M of the
  wings, backs and bellies as each bird comes round, and a caller passes in three quarters
  with its bill thrown open. Heading, climb and bank are read off each bird's own path;
  the wheel's circles are uneven (slow and rising into the wind, fast down it); wings beat
  in short runs between glides, the upstroke the longer part with the hand folded, the
  body riding up on each downstroke, at 2.4, 3 or 4 beats a second (a whole number of
  drawings on twos). A gull leaving its perch stands up with its wings thrown high for two
  drawings, pushes off from rest and eases into the flock's way. The gull gained a grey
  mantle that shows from the side and from above, a white tail, a wing that keeps its
  thickness seen on edge, and its feet tucked under the tail. Its flight sheet: `dev/gull`.
- *The town's detail* (`sets/town.js`; a parallel agent with that file to itself and a
  contract: the views, the plan, the sprites' split and the lit windows untouched; its
  crops checked again by the lead). Flat roofs got a rail, washing on poles, air
  conditioners, the stair hut's door and lamp, the tank's stand, ladder and pipe, puddle
  stains and signs on steel frames; walls got floor slabs, balcony screens, bedding over
  the rails, curtains, sills, rain streaks, downpipes, a lit entrance, a name sign at the
  corner; three rows of far town with lit windows and a line of pylons. From the river:
  the clouds' reflections as level smears, wind bands, ripples, foam lines and a glitter
  path, channel buoys, a net's floats on their rope, the high-water mark, drain mouths
  with their stains, mooring rings, ladders, tyres, reeds with seed heads, benches,
  bicycles and a «no fishing» board on the crest, a quay with cranes and a freighter on
  the horizon, rivets, gussets, a walkway rail and the name plate on the bridge, a water
  gauge on the pier. From the bank: cast shadows of every standing thing in one multiply
  fill, lanes, a stop bar and its painted word, a crossing, gratings, a light truck, a
  van, bicycles, scooters, a post box, a street mirror, a bus stop, striped awnings,
  banners, crates, doors with their steps, meter boxes, gas bottles, dishes, yards with
  block walls, shrubs and washing poles, weeds and worn paths on the levee. Found on its
  crops and fixed: things on the sloping wall were screen-aligned blobs (they lie in the
  wall's plane now, the tyres open rings), the banks' reflection was painted over the
  boats, shrubs and gas bottles read as balls, the reeds' dark in the water was a blob.

**Looked at:** the gull's flight sheet and the star's spacing chart before any shot;
strips at 6 to 12 drawings a second of the star's whole way, a caller's pass, the wheel
and the take-offs; full-size crops of every cloud in the three views, the near gull, the
cloud lit from inside, the landing, and each view of the town in halves. `review.mjs`:
nothing flagged in the three shots (the black first frames are no longer flat: the film
finish is on them); its warnings are all in stretches this round did not touch (the flat
frames from 42 s on are the part of the song with nothing built yet, the still stretch at
24.2 to 26.3 s is the animatic's video shop, the jumps at 111 to 115 s are the style
test's rings). Both contact sheets and the 1440 render's frames at 2.2, 4.0, 6.2, 8.6,
11.9, 13.0, 16.4 and 18.2 s looked at.

**Open.** A gull flying exactly across is still its weakest drawing (side-on a beating
wing is a flag): the wheel's birds are turned a little to us on that leg. The light that
stays behind the roofs touches nothing in the town yet (no wall or window takes its
green). From the river the roofs cannot show over the left crest (the eye is 3.2 m up):
a higher eye or one tall block near the bank would give that skyline. Shadows are a
designed 1.7 m per metre of height: the true length would put the street in shade. Each
call's own second is still by ear.

**Lessons** (→ `style-cel-anime`, `animate`): a cloud is a lit volume, a cauliflower all
over, with the light kept to the side; a thing says what it is by how its speed changes:
write its way in parts and judge it on a spacing chart; a bird is seen from where the
camera is, its attitude read off its own path, its beat a whole number of drawings; a
place's detail is what use and weather left on each surface, painted in the plane it lies
in.

## Round 7 (user) · the avenue lights up: things in their own planes, and people who are bodies first

The user approved round 6 («That works for me, carry on with the avenue»), and shot 4,
«The avenue lights up» (18.5–24 s), was built for real: the covered shopping street as a
set (`sets/avenue.js`: one plan in metres, thirteen bays under a glazed vault, every shop
front with its own stock, awnings, hanging and standing signs, the globe lamps, a camera
that looks down it), the signs striking on the song's bass and the lamps coming on from
the far end, and a crowd (`cast/mob.js`). The user looked at stills of it several times
during the round and none of them passed:

> «At a glance I see two perspective errors: the price cards face the camera, and the
> bicycle looks odd. Another thing that throws me off is that the people and the cat do
> not have the same level of detail or the same tonality, and they do not fit in. For me
> the artistic reference is the third image I am sending you (look at its colours and its
> level of detail).»

> «I think they still do not have a good perspective, and there is a stick floating, laid
> over the tomatoes.»

> «Maybe I am asking for something very difficult, but could the price cards have the same
> perspective as the ones below them? I am only asking. I think you are making them more
> complicated than they are.» · «And the lettuce's card, I think, is laid over the
> lettuce.» · «This board is floating.» (the ミカン board on the paving) · «And these
> tomatoes float.»

> «The people are too polygonal; they look nothing like the reference.»

> «The characters still lack a lot of detail; it is not good enough for me that it is done
> fast. By the way, the man's face is scary, very scary. The cat looks as if it were
> levitating... In short, a lot of detail is missing, and it has to be done well.» · «The
> arms... the legs, the proportions, the clothes, the feet...»

The reference (the user's still, not committed): three customers seen from behind in a
shop aisle. A boy reading at a magazine rack (a big mass of dark hair with a ragged edge,
an olive T-shirt with a ribbed collar and set-in sleeves, high pale jeans with a belt, a
yoke and a stitched back pocket, folds behind the knee); a girl beside him (a bob, a
striped top that blouses, wide pale shorts, a white bag on a long strap, bare legs with
one hard-edged shade and two ticks behind each knee, sandals with a strap round the heel);
farther on a woman in a yellow sleeveless dress, big curly hair, her weight on one leg.
Flat middle colours, ONE second tone with a hard edge, a thin dark line, a dark shadow on
the floor under each.

**What was wrong**

- *The grocer's cards* were rectangles facing the camera on sticks, in front of goods that
  recede in perspective; one stick stood in front of the tomatoes it was stuck behind, and
  the lettuce's card was painted over the lettuce.
- *The bicycle* was drawn along the camera's axis: two wheels on top of each other.
- *The ミカン board* had no foot on the paving and no shadow; *the tomatoes* were a heap
  drawn over the crate's rim instead of inside its walls.
- *The people*, three times. First paper dolls in screen space with their own palette and
  a thicker line than the set. Then polygons: bodies of straight segments. Then a quick
  third version that still had sausages for arms and legs, shoes like blocks, clothes
  without a cut, and a man walking at the camera with two dots and a line for a face. None
  of them stood ON the set's floor: they were placed by a screen point and a scale.
- *The cat* was a flat shape whose base was a straight line above its shadow.

**What changed**

- *The stall* (`sets/avenue.js`). A card lies in the stall's own plane, parallel to the
  crate tags under it and going to the same vanishing point; its stick stands at the
  crate's back rim and is drawn before the goods; the crate's near walls are drawn again
  over the goods, and the heap is inset inside the walls. The other shops' cards (the
  fishmonger's, the wagons', the fan's) follow the same rule. The ミカン board stands on
  the paving with a wedge behind it, a foot line and a contact shadow. The bicycle is
  parked turned off the avenue's axis.
- *The people, from nothing* (`cast/mob.js`, its model sheet `dev/mob`). Each one is a
  body before it is a drawing: a build in metres measured in heads (five builds), put in a
  pose (a stance with the weight on one leg; a walk whose feet plant, roll from heel to
  ball and leave from the toes, the knees found from the feet by two-bone IK, the hips as
  high as the standing legs allow, the shoulders turning against them; a stoop), and
  projected by the SHOT'S OWN CAMERA. So the far foot of a stride is higher on the paving
  and smaller, a body turned three quarters is narrower, and the feet are on the floor the
  set draws. Then it is dressed: every limb one contour with a profile of its own (a calf
  swells higher on its outer side), arms whole from the shoulder's slope to the wrist with
  a set-in sleeve's seam, every garment a tube of rings round the body that hangs from
  where it is held (a top blouses over a waistband, a skirt goes round both legs where
  they are, a hem is the near half of a ring with its pleats), the reference's cut drawn
  on the garment's surface in any view (the jeans' yoke, pockets with their stitching,
  belt loops, a collar's band, a zip, a stand collar with gold buttons, lapels over a shirt
  and a tie), shoes as solids from a sole's outline (sneakers, flats, loafers, sandals
  with their straps; the sole shows when a foot leaves the floor), hair as one dark shape
  with a silhouette of its own per view (a bob, a boy's mass with ragged strands, big
  curls, a low ponytail that swings, a bun), one second tone on the screen side away from
  the nearer shop fronts, the shade of a sleeve on the arm, of a hem on the legs and of
  the hair on the back, and a dark shape on the floor under the figure, tighter under each
  foot that is down. Every paint goes through the set's own light at the place the figure
  stands, so the crowd is dusk-coloured with the set and warms with it bay by bay.
- *The faces.* Nobody near shows one: they stand or walk with their backs to us. The two
  who come towards us are far (45 to 80 px tall) and have the genre's crowd face: two dark
  eyes low in a round face, a brow, a tick, a small line.
- *The cat* is a pear of rings standing on the floor: its lowest ring is ON the paving and
  its near half is the line the cat meets the floor with, a dark shape under it, its tail
  lying on the paving round to its side with the tip lifting, a tabby's bands as the near
  halves of rings, the ears' backs; an ear turns to the first sign's click and to the
  neon's, and it looks up when the lamps come on over it.
- *The staging.* Two stand at the wagon of old books (the boy lifts his head when the
  lamps reach him, the girl turns hers to the neon), a woman goes home with leeks over her
  shoulder, a schoolgirl walks away down the middle, a schoolboy and a man with a
  briefcase come from the far end. Each is on a ray of its own from the vanishing point
  (two figures on one ray cover each other for the whole shot, however far apart they
  are), checked by a script on every pair at every quarter of a second, so nobody's
  outline touches another's or the set's lit stand, manhole, board or bicycle. Two more of
  the cast (a clerk, an old woman) are on the sheet and not in the shot: there was no free
  ray for them.

**Hands (skill hands).** No near figure shows a hand, by staging: hands in the pockets, or
in front of the body with what is carried, so that no grip is invented. The two far
walkers' arms end in a mitt (and a fist on a briefcase's handle) that is 3 to 5 px in the
shot; on the model sheet they are drawn five times larger than they are ever seen. If one
of them is ever brought near, its hand is traced on a reference and goes on a hand check
sheet first.

**Looked at:** the model sheet at 2880 in quarters against enlargements of the reference
(four passes: shoulders and sleeves, shoes, hair, the stoop, the mitts, the cat); eight
drawings of a walk from behind and from the front; the cast at the shot's sizes at dusk
and under the lamps; the shot's stills at 18.6, 19.6, 21.0, 22.3, 22.8 and 23.7 s whole
and in 3× crops of the crowd; 2880 crops of the couple, the shopper and the cat; strips
at twelve drawings a second of the shopper's walk, of the two heads' moves and of the cat
through the shot. `review.mjs`: nothing flagged between 18.5 and 24 s; its warnings are
all in stretches this round did not touch (the flat frames from 42 s on are the part of
the song with nothing built yet, the still stretch at 24.2 to 26.3 s is the animatic's
video shop, the jumps at 111 to 115 s are the style test's rings). Both contact sheets
looked at.

**Open.** The figures are at a crowd's level: at five times the shot's size (the sheet's
first page) they are plainer than the reference's three people, which are that picture's
subject (cloth folds are few and placed by rule, the three-quarter head from behind is
simple, the sneakers are plain). Seen from the front a carried arm would show a wrist
with no hand, so everyone who comes towards us swings their arms. The far walkers' hands
are mitts. Nobody stops, greets or looks into a shop yet; the avenue's later shots (the
walk, the title) will need figures that pass near, with traced hands.

**Lessons** (→ `style-cel-anime`, `animate`): a card, a tag or a board lies in the plane
of the thing it belongs to and stands on something; what is in a container is drawn
inside it (far rim, contents, near walls); a crowd is bodies before drawings: a skeleton
in metres, posed, projected by the shot's own camera, then dressed in contours and rings;
a thing that sits has a ring on the floor for a base; one ray from the vanishing point to
each figure; and people are not a thing to do fast: the sheet at five times the shot's
size, against the reference, comes before the shot.

## Round 8 (user) · a figure is one thing: outlines that join, and a walk that reaches the head

The user watched round 7's shot and its model sheet:

> «When the light comes on, the cat's head comes apart from its body. The head of the man
> seen from the side is still wrong. The people walk very robotically. The shoulders in
> general are not well made or integrated.»

Four notes on `cast/mob.js`, and one cause under all of them: each figure was still an
assembly of pieces, every piece closed with its own outline and moved by its own number.

**What was wrong**

- *The cat.* Its head was a closed shape with a line all round it, laid on the body like
  a lid, and «looking up» moved the head by one number while the neck stayed where it
  was: on the drawing the lamps come on, the two parted. It also went from ahead to up in
  a single drawing.
- *The head seen from the side* (the boy at the wagon of books, three quarters from
  behind). It was built: an egg of hair, a cheek added to it, on a neck like a post that
  stood ON the collar. The body under it was upright while the head bowed.
- *The walks.* In the sheet's strip of eight drawings the torso, the arms, the hair, the
  dress and the leeks were the SAME drawing eight times: only the feet changed. The
  cadences were slow for the speeds (0.7 to 0.85 cycles a second).
- *The shoulders.* A sleeve was a closed piece with its own outline laid over the body's
  closed outline: a line between the shoulder and the arm all the way round, a step where
  the two outlines crossed, shoulders square at the height of the neck's base. Measured
  against the reference's girl at the same head size, the limbs were 50 to 68 % thicker
  than hers.

**What changed**

- *One outline for one thing.* Body and sleeves are inked as one shape: every outline of
  the pieces that are one cloth is stroked first at twice the line's weight, then the
  flats are painted over them, so only the line round their union is left. A sleeve
  leaves the garment's own outline at the top of the shoulder, goes over the round of the
  shoulder and down the arm; inside the shape there is only the seam, from the top of the
  shoulder in a curve to the armpit, and the arm's inner side where it lies on the body.
  The shoulders slope; the collar is a ring tilted round the neck (higher at the nape);
  the neck is drawn UNDER the clothes and widens into the shoulders; a bare arm comes out
  from inside its sleeve. Limbs are slimmer (the reference's measure), the girl's hips
  narrower, the man's torso narrower and his head bigger. An arm that swings is one piece
  on one layer: split in two halves with the body between them, its elbow came apart (a
  forearm like a box beside the man's jacket, found on the walk strip).
- *The head, traced.* Hair, ear, cheek, jaw, nape and throat are traced point by point on
  the reference's boy, in the head's own units, and the tracing was checked by drawing
  its points over the reference. It is stored turned upright and bowed back about the
  collar, so the head lifts when the lamps come on. The neck's top goes with the head and
  its foot stays inside the collar, which is the body's: the first version turned the
  neck rigidly with the head and swung it out of the shirt at both ends of the move. The
  hair has the reference's own second tone (its underside, from the fringe along the
  lower edge to the nape) instead of a highlight nobody drew. The boy stoops over the
  books as the reference's boy does over his magazine; his head is bigger (0.24 → 0.262
  m) and his shoulders narrower. The girl's turned bob is designed on the same
  construction: the reference has no bob in three quarters to trace.
- *The boy whole, against the reference.* Side by side at the same head size from the
  hair to the frame's bottom, his belt was a tenth of a metre too high (a short body on
  very long legs) and his clothes were tight: the belt is where the reference has it
  (waist 1.07 → 0.955 m), the T-shirt's sleeves reach near the elbow, and the jeans are
  looser (a `fit` on the trousers' legs, wider hips).
- *Comparing at the same size.* Two side-by-sides made the tracing look wrong when it was
  not: one was not at the same scale (the traced head is 1.22 of its nominal unit), and
  in the other the reference's hair read a fifth wider than it is because it merges with
  a dark shelf behind it. The reference's darks stretched (levels 20–80 to 0–255) showed
  the hair's real edge, and its two tones.
- *The walk, from the hips up.* Rewritten: the weight goes over the standing foot (the
  whole body sways 3 to 4 cm), the pelvis drops on the side of the leg that swings and
  the rings of the clothes list with it, the shoulders slope and turn against the hips,
  the body is lowest just after a foot lands and highest as the legs pass (never higher
  than the legs reach: no leg over-stretches, checked by a script that prints each
  drawing's numbers), an arm swings from the shoulder against its leg and bends at the
  elbow as it comes forward, and what hangs follows late: the ends of the hair, a hem, a
  bag on its strap, the leeks. Each walker's cadence is its speed over its stride, near
  one cycle a second and each their own (0.88 to 1.02), and each has their own weight
  (bounce, sway, the arms' swing).
- *The cat.* Its head is one fur with its neck: no line under it; the outline runs from
  one cheek's tuft over the skull to the other and stops where the neck comes out. The
  neck's top ring follows the head and sits inside it. Looking up tips the skull back
  (the ears sink behind its top and shorten, the crown's stripes lengthen) over two
  drawings. Its shoulders are a little wider.
- *The rays again.* With the new speeds the far walkers were moved (the man starts at 48
  m, the schoolboy at x 1.95, 38 m): the script's smallest gap between two outlines over
  the shot is 5 px.

**Hands (skill hands).** Nothing changed: no near figure shows a hand, by staging, and the
far walkers' mitts were not touched (the arms they end are slimmer and whole).

**Looked at:** the model sheet's four pages at 2880 (`dev/mob/sheet.jpg`: every figure
large; the twelve drawings of a second of walk, a woman and a schoolgirl from behind, a
schoolboy and a man from the front; the cast at the shot's sizes at dusk and under the
lamps with the cat ahead, turning up and up from two sides; the boy's head bowed, half
and lifted and the girl's turning) in full-size crops, pass after pass; the boy beside
the reference at the same head size; every one of the shot's 66 drawings at 1920: the cat
through the lamps, each walker cut out a cell per drawing over two seconds, the couple at
eight moments.
`review.mjs` on the whole scene: nothing flagged between 18.5 and 24 s; its warnings are
the same three as in round 7, all in stretches this round did not touch (flat frames from
42 s on, where nothing is built yet; the still stretch at 24.2 to 26.3 s, the animatic's
video shop; the jumps at 111 to 115 s, the style test's rings). It ran before the boy's
last pass on his proportions (he stands still: its measures do not change). Both contact
sheets looked at.

**Open.** The figures are still at a crowd's level. The two who walk away near us carry
what they hold in front of them, so their arms do not swing: only the two far walkers'
do. A skirt swings and lists as a whole; it does not yet show a thigh pushing it at each
step. The girl's head turns through three drawings of different construction (three
quarters, the back, three quarters), so it changes shape a little between them. The
hair's highlight exists only on heads seen from straight behind at the sheet's size. The
cat's look up is small from behind (ears and stripes): it reads on the strip, less at
speed.

**Lessons** (→ `style-cel-anime`, `animate`): pieces that are one thing are inked as one
outline (stroke them all at twice the weight, paint the flats over) and anchored to each
other, or they part on some drawing; a neck goes under the clothes into a tilted collar; a
turned head is traced whole on the reference, checked by overlay and pivoted at the
collar, and compared at a head size measured on both; a walk is written from the hips up
and judged on the twelve drawings of a second, where everything above the feet must
change; a still that passed says nothing about a move: cut each mover out of the shot one
cell per drawing.

## Round 9 (user) · a head that turns shows a face: one drawing per view

The user watched round 8's shot and sheet, on the couple at the wagon of books:

> «Quite a lot better overall. The man's face, and now the woman's too, are just as bad:
> can't you see that there is no face, and that the neck is odd? He looks hunchbacked, and
> neither he nor she has any features or eyes.»

**What was wrong**

- *No face.* Round 8 traced ONE turned head (the reference's boy, three quarters from
  behind: a cheek, an ear, no eye) and used it for every turn of the head between 17° and
  126°. So when the girl turned to the neon, and when the boy lifted his head to the
  lamps, the drawing that came up was still the one with no face on it: a skin shape with
  a hair cap. The round-7 rule «nobody near shows a face, by staging» had become «nobody
  near HAS a face», on the two figures the shot asks the viewer to watch.
- *The hump.* The boy had a `stoop` of 0.24: his torso leaned forward from the hips while
  the camera looks at him from behind, so the shirt's back was seen as a dome above the
  belt with the head hanging in front of it. The neck's anchor was not the cause: measured
  again on the reference under a 10 px grid, its collar is where the code puts it.
- *The neck.* Lifting the face turned the whole drawing about the collar, the pivot of a
  bow: the head swung back like a lid and the neck leaned with it.
- *The girl's shoulders.* Under her wide neckline the skin of the shoulders was painted
  past the blouse's outline with no line of its own.

**What changed** (`cast/mob.js`, `segments/open.js`, `dev/mob/scene.js`)

- *A drawing per view.* The head's view is chosen by the head's own yaw: the back (under
  29°), the lost profile (the traced `L34`, to 64°), the profile (new, `SIDE`, to 126°)
  and the front. The profile is a whole drawing in the same units and on the same collar
  anchor as the traced one: forehead, the brow's ridge, a nose of one small point, lips,
  chin, the jaw up to the ear, the ear with its two inner lines, the nape and the throat;
  two hair shapes for it (the boy's thick hair with a fringe in three pointed strands and
  a sideburn; the girl's bob, with its fringe, the lock in front of the ear and a hem in
  points).
- *Eyes.* `eyeOf()`: the white, an iris with its dark top and a pupil, one light, a thick
  upper lash that tapers, the lower lid, a brow, and for a girl two flicks at the outer
  corner; shut, it is the lash alone, curved down. In a profile the eye is a wedge with
  the iris against its front edge: the first version (a round eye with the iris in its
  middle) read as a front eye pasted on the side of a head. Under 48 px of head the iris
  is one dark shape with its light, so the eye still reads at the shot's size.
- *Two pivots.* A forward bow is the neck's (the drawing turns on the collar, as the
  reference was traced); lifting the face is the head's, on the top of the neck (`pivot`
  in each drawing), with a quarter of it given to the neck. The neck's top goes with the
  head, its foot stays in the collar.
- *The boy upright.* No stoop; he stands more side-on to the wagon (heading −60°, the
  reference's) and bows only his head. His shirt's back is a back again.
- *The girl's shoulders.* The skin stays inside the neckline and the neck's two lines go
  on down the slope of the shoulders. `stand()` takes a `torso` turn: the chest turns on
  planted feet and the hips follow a third of the way.
- *The acting, written once* (`Mob.ACT`, used by the shot and by the sheet): the boy reads
  in profile with his lids low, shuts his eyes on the drawing he starts to lift his head
  and looks up at the lamps with them open; the girl has her back to us, turns her head to
  the neon with her eyes shut, then her chest, and looks at it in profile. Nobody in the
  shot is a faceless head on any drawing.

**Hands (skill hands).** Nothing changed: no near figure shows a hand, by staging.

**Looked at:** the model sheet's five pages at 2880 (`dev/mob/sheet.jpg`; page 4 is the
couple's three drawings each, page 5 their two faces large), in full-size crops, over
three versions of the eye; the couple at the shot's size on the sheet under both lights;
ten drawings of the shot at 1920 with the couple cut out at three times their size (the
reading pose at dusk, the girl's turn drawing by drawing, the boy's lift, the last pose);
the gap script again with the boy's new heading (smallest gap between two outlines 5 px,
as before); the rendered clip with the couple cut out one cell per drawing over the two
reactions (23 drawings): she goes from her back to the profile with her eyes shut in one
drawing and opens them on the next, he lifts his head over two drawings, his eyes shut on
the first.
`review.mjs` on the whole scene: nothing flagged between 18.5 and 24 s; the same three
warnings as in rounds 7 and 8, all in stretches not built yet or not touched (flat frames
from 42 s on; the still stretch at 24.2 to 26.3 s, the animatic's video shop; the jumps at
111 to 115 s, the style test's rings). Contact sheet looked at.

**Open.** There is no frame of a head in profile among the user's references: this
profile is built on the film's own heads (`cast/riku.js`, `cast/akane.js`), not traced,
and a frame of the genre in profile would let it be measured like the rest. There is no
three-quarter view from the FRONT yet: a head between the profile and the front uses one
or the other. The lost profile (round 8's tracing) is now used only between 29° and 64°,
and has no eye, as on the reference. The girl's turn is three drawings of different
construction (back, profile shut, profile open). The figures stay at a crowd's level of
detail next to the two protagonists.

**Lessons** (→ `style-cel-anime`): a head has a drawing per view, chosen by its own yaw,
and each drawing a figure can reach in a shot is looked at large before the shot is
rendered: one drawing stretched over every turn gives a head with no face; whoever reacts
in a shot shows a face while they do it (staging may hide a face only on figures that do
nothing); an eye in profile is a wedge with the iris against its front; a bow turns on
the collar and a lifted face on the top of the neck; a lean on a body seen from behind
reads as a hump, so bow the head and keep the back straight.

## Round 10 (user) · the video shop: a hand comes out of the arm, and the arm out of the body

Shot #05, «The video shop» (24–29.5 s), animated for real: the back wall of a rental shop
as a painted set in metres (`sets/videoshop.js`, two views of the same wall), Riku from
behind on the figure kit, the shop's calico on the sill watching the green light go by
outside, and the insert «His finger on the spines»: the finger runs along a row, stops on
one tape, hooks its top and tips it out.

The first hand check of the insert was a hand in profile entering from the side, traced on
the only pointing hand among the references (a profile). The user, in three messages:

> «The hand is missing fingers; do it seriously if you can.»

> «Besides, I don't think the hand would even look like that. I can't tell either: since
> you don't let me see the whole scene, it is impossible for me to know the context.»

> «If he is facing the shelf, what sense does that hand make? The hand, let me remind you,
> comes out of the arm, and the arm out of the body. If he is pointing in front of himself,
> the hand should be perpendicular to his body, not horizontal: think a little. It is no
> good forcing things just because you have no exact reference, as with the man's face
> before, where you were set on doing the same thing. No: every view has its own
> perspective and its own way of being drawn. I don't put the reasoning at its maximum for
> you to copy.»

**What was wrong**

- *The view was borrowed.* The shot was built round the reference there was. A boy who
  faces a shelf and touches a tape in front of him has his forearm going away from his
  body, into the wall; a camera at his shoulder sees it come up from the bottom of the
  frame and sees the back of his hand. The profile hand laid across the frame belonged to
  nobody standing in that room. It is the same mistake as round 9's head (one traced view
  used for every turn): a drawing of one view made to serve another.
- *Fingers missing.* The traced profile showed the index and the thumb and folded the rest
  into a block with two lines: at the insert's size it read as a hand with two digits.
- *No context.* The hand had been sent cropped. Whether it made sense could only be seen
  with the boy in the frame, and the wide cut had not been shown beside it.

**What changed** (`cast/hand3.js`, `segments/shop.js`, `cast/mob.js`, `sets/videoshop.js`,
`dev/hand3/`, `dev/handcheck/`)

- *One arm for both cuts.* His right arm is a thing in the room's metres: it hangs from
  the shoulder the figure has in the wide cut (`Mob.shoulders`), the elbow drops, the
  forearm rises to the row and the index's pad is on the spines' face. The figure draws
  its upper arm on that same elbow (`armAt`). Each cut draws what its camera sees: in the
  wide one, a small hand at the shelf beside his shoulder; in the insert, the forearm from
  the bottom of the frame, the back of the hand with the knuckles of the three folded
  fingers and the thumb to its left, the index going into the picture.
- *A hand with every finger* (`cast/hand3.js`): the forearm, the hand and five digits as
  bones with their joints, posed by angles (open, read, hook, point), reached to a place
  by IK, and drawn from a camera: the outline, lines where parts overlap or digits touch,
  knuckles, nails, one shade tone, a cast shadow on the spines; the tipped tape is a solid
  the fingertip goes behind (`VideoShop.pick3`). Its model sheet (three views of each
  pose) is `dev/hand3/scene.js`.
- *He stands where the action is.* Riku moved to x 0.27 so the tape he picks is just left
  of his right shoulder, and his reading hand shows beside him in the wide cut instead of
  being hidden by his back.
- *The wrist.* With the wrist bent back the finger climbed the wall, and from behind that
  read as a finger held up; a little flexion lays it flatter on the spine.
- *The hand check shows whole frames* (`dev/handcheck/point.png`: the wide cut and three
  moments of the insert), and the rejected profile tracing left `cast/hands.js`.

Found on the way, before the user had to: a finger lost its outline wherever a tape was
behind it (the model took «something behind the skin» for «something in the way»); the
cast shadow's edge was a comb (samples at the hand's rim land far apart on the wall: the
mask is closed before it is traced); two round things side by side in the shop's window
read as a face looking in; and the green light, which passes OUTSIDE, tinted a white cat
green until the figures took only a share of it.

**Lessons** (→ `hands`, `CLAUDE.md`): the view of a hand is worked out from the body and
the shot's camera before any reference is opened, and a reference of another view is never
bent into the shot; an insert is the same arm as its wide shot, in the set's metres, so
the two agree; with no reference of the view, the hand is built as a body with every bone
and looked at from the camera, and judged on a model sheet first; a hand is shown to the
user in the whole frame of every shot it is in.

### The shot rendered: the hand is approved, the body is not

The user, on the render of the shot:

> «The hand has turned out extremely well. What is quite mediocre is the body and the
> clothes.»

**What was wrong.** Riku in the wide cut was the crowd's figure in his colours: a torso
tube with the crowd's sleeves and trousers, shade laid in even bands down every side,
headphones that read from behind as a white necklace with two pendants hanging on the
collar, and an elbow closed by its own outline like a doll's joint. That kit is made for
people at the back of a street; the protagonist, a third of the frame high, showed all of
its shortcuts.

**What changed** (`cast/rikuback.js`, `cast/mob.js`, `segments/shop.js`)

- *Riku from behind is a drawing of its own* (`RikuBack.draw`), on the kit's skeleton
  (`Mob.rig`), so the weight shift, the head and the approved right arm still agree with
  it. The kit only adds his head and the walkman (`Mob.draw`'s `only`).
- *Clothes he wears, not tubes:* a loose olive T-shirt tucked into pale jeans, blousing
  over the belt; the jeans with their yoke, back pockets, seat seam, side seams, belt
  loops and a brown belt; the sleeves leave the shoulder at its round.
- *Shade that follows the form:* one tone in shapes, wide under the raised arm, pinched at
  the small of the back, wider where the shirt blouses; on the legs down the side away
  from the light, tapering, under the seat and between the legs. Few folds, placed where
  cloth bends: the pull from the raised arm, the knees, the blouse.
- *The raised arm:* reaching forward, it goes behind the back's side at the armpit (the
  sleeve and arm are drawn before the torso), and the side carries a short line into the
  armpit.
- *Elbows:* the bare arm is one contour with its forearm, inked on the elbow's point side
  only, with a crease; the left hand goes into the front pocket.
- *Headphones round the neck read from behind by their cups:* orange foam rims and dark
  shells over the shoulders beside the neck, the band from hinge to hinge above the
  collar, which stays visible.

The user took it «as good, for now». The hand, its arm and the insert are unchanged.

**Lessons** (→ `style-cel-anime`): a protagonist is never drawn with the crowd's kit; a
figure from behind is its own drawing; shade is one tone in shapes that follow the form,
never even bands; folds are few and placed; an arm reaching forward goes behind the back's
side; an elbow is one contour inked on its point side; headphones round the neck read from
behind by the cups over the shoulders.

**Status:** shot #05 done. Next, #06 «The counter» (29.5–34.5 s): its set view (the
counter top as the customer sees it) is built; the clerk, the bag and Riku's hands there
come next, with their hand check.

## Round 11 (user) · the counter, and a 1990s picture instead of a 2010s one

Shot #06, «The counter» (29.5–34.5 s), animated for real (`segments/counter.js`,
`cast/clerk.js`, the set's third view in `sets/videoshop.js`): the clerk across the
counter, seen from Riku's eyes, stamps the rental card with a round date stamp held in a
fist, holds the card down by its near corner and slides it over; then he holds a kraft
bag open with his left hand (its mouth an arch from seam to seam), drags the three tapes
in with his right and pushes the bag to Riku with a flat hand. His forearms and hands are
the arm model of round 10 (`cast/hand3.js`) in the view's tilted camera, each hand's
shadow on whatever is under it. Both hand checks were shown in whole frames before the
render (`dev/counter-shot/`).

The user, on the render:

> «You know, hands are the hardest damn thing there is for an AI, and so far this is the
> best I have seen: incredible on that front. There are two details: the clothes have no
> volume, and the arm (the elbow) looks joined by a polygon. A deeper problem is the
> drawing and colour style: everything you make looks more and more like an anime from
> 2010–2020, when the style is the 80s–90s.»

Then, on the colour sheet: «Yes, carry on with the darks and the detail»; and on the darks:
«Carry on with the exteriors and then close the round».

**What was wrong**

- *Clothes.* The apron's bib, pocket and band were outlined with chords between the
  clerk's sides, so they lay flat across a round body.
- *The elbow.* The bare upper arm and the forearm were two solids meeting at an angle, and
  the seam showed as a facet. The forearm's shade also zigzagged: read off the model's
  normals, its edge followed every small bump of the arm.
- *The period.* Measured with one script on the user's convenience-store frame and ours:
  - lavender and violet in the skies and the shade, and candy pastels;
  - a picture far too light: in the shop L* 21–36 at the darkest 1 % and 68–76 at the
    median, where the reference has 18 and 42;
  - backgrounds with every crisp little mark of a digital painting, where the reference's
    are loose gouache;
  - and a technical cast: every paint had been picked through the broadcast look's pink,
    and under an aged print that pre-compensation turned the lights green-grey.

**What changed**

- *Cloth on a round body* (`cast/clerk.js`): every edge of the apron sampled along his
  round front; one hard-edged shade where it turns away, a shade under the bib's edges,
  the pocket and the waistband, gathers where it bunches.
- *One round elbow* (`cast/hand3.js`): the upper arm melts into the forearm over the
  joint, inked as one contour; the forearm's light is smoothed along its length over 3 cm
  of skin, so its shade is one simple shape (the hand's own shading is untouched: a pixel
  diff showed only the forearms changed).
- *The print finish for the whole film* (`CelFilm.post` with `look: 'print'`, measured on
  the user's frame), with the cel paints themselves under it (`Sky.pc` and the sets' `pc`
  are now plain paints).
- *A period paint map* over every set, the crowd and the gulls: 79 lilacs and violets
  became a slate blue-grey or a dusty rose; candy pastels lost a fifth of their chroma;
  oranges and yellows kept theirs.
- *Hair and skin:* Riku's hair near the print's black; skins lighter and pinker than the
  room; the counter a darker wood-grain board, because skin, counter, bag and wall had
  landed on one tan and the hands dissolved into it.
- *Darks:* the hollow under each board and the back of the video shop's shelving go down
  to the print's black (L* 16.7 at the darkest 1 %), half the cases are dark rental boxes;
  the avenue's paving is a step darker than its shops; the konbini went through the same
  map (15.6).
- *Painted backgrounds:* `CelPaint.gouache` (an edge-keeping smoothing) runs once over
  every set's cached painting (3 for wide views, 2 for close ones): lettering and tiny
  marks become dabs of their colour, edges between areas stay, and the cels stay crisp
  over them.
- *Dusk exteriors* (`sets/town.js`, `sets/sky.js`): a face turned from the sun goes down
  into a dusk brown instead of a violet, cast shadows multiply by the same brown, the
  zenith is a deep dusk blue, and the river darkens as it comes nearer. The darkest 1 %
  went from L* 42–48 to 34–40 at 2, 9 and 14 s, so the houses' backs and the bridge's
  undersides read against the sky.

Every step was shown as before | now | the reference, with its numbers; the user approved
the direction on the first sheet. `dev/look90/` renders film times under each look.

**Lessons** (→ `style-cel-anime`, `hands`): lavender shade, violet skies and candy
pastels date a picture to the 2010s; measure the user's period frame and ours with one
script (L* at 1, 50 and 99 %, chroma, the cast of darks and lights) before touching a
colour; paint with the cel paints themselves under the finish, because a pre-compensation
for one look becomes a cast under another; every place has its darks at the print's black
and skin is lighter than what it lies on; backgrounds are loose gouache under crisp cels;
cloth on a round body is outlined along its round; an elbow is one melted joint; a
modelled forearm's shade is smoothed into one shape; a hand flat on a surface has its
thumb on it.

**Status:** shot #06 done; the whole opening and the style test re-rendered in the new
look. Next, the rest of intro A: the door bell (34.5–36.5 s), the headphones
(36.5–40.3 s) and PLAY (40.3–41.9 s).

## Round 12 (user) · a gentler gouache: the small things come back

The user, on round 11's render:

> «I think the filter being so strong has wiped out a lot of small details.»

**What was wrong.** The gouache filter (`CelPaint.gouache`, an edge-keeping smoothing run
once over each set's cached painting) was at radius 3 on wide views and 2 on close ones.
In full-size crops:
- the video shop's spines were coloured noise;
- the avenue's small print and price tags were smears;
- the town's window bars, wires and the parked scooter's parts had gone.

That is the detail the earlier rounds were about.

**What changed.** Four strengths were compared on six frames (town, avenue, video shop,
spines insert, counter, konbini) in full-size crops: no filter, radius 1, half of radius
3 mixed back, and radius 3. Radius 1 is almost indistinguishable from no filter on the
small things and still softens the paintings' pixel-sized edges. Half-mixing left ghosts.
Every set now calls it at 1, which is the function's default (`styles/cel-anime/paint.js`).
Comparison: `out/show/r12-gouache.jpg` (not committed).

**Lesson** (→ `style-cel-anime`): a filter over a finished painting only takes away.
Choose its strength on full-size crops of the busiest parts of every set, and keep the
weakest that does the job. Looseness is painted in (things as dabs and strokes), never
filtered in.

## Round 13 (in progress) · the door bell, the headphones, PLAY; one bar for the whole film

**Built so far.**
- **#07 «The door bell»:** VideoShop's `door` view. Riku walks from behind with the bag
  under his left arm, shoves the bar with his right palm, goes through and is taken by the
  pier. The bell rings on the swing and again when the closer brings the door back.
- **#09 «PLAY»:** the walkman close-up on the avenue's `hip` view. His hand comes down
  over it, waits and lifts a little, then the index presses PLAY on the fill and the reels
  turn. The hand's drawings are on twos counted from the fill, so the key goes down on the
  drawing where the pad meets it.
- **The pressing hand:** the index, not the thumb. With the hand hanging palm in, the thumb
  is to his front and cannot reach a key behind his hip.
- **The small walkman** (Mob's) is now the close-up's object: PLAY at the front, the jack
  at the back, the cassette on end behind a tall window.

The user, on the PLAY shot's frames:

> «One thing I see: in this view the character and the details are extremely well done
> compared with the others.»

**What differs.** The two drawings were cropped side by side.

The hip view:
- shades the shirt and jeans from the 3D body and the light;
- builds the jeans, belt and hem at real sizes (seams, double stitching, rivets, loops, the
  hem's fold tips at the belt);
- lets everything cast a shadow on what is behind it.

Riku from behind, filling the frame at 34.5 s, has:
- a flat shirt with one pasted shade patch;
- sleeves as one flat shape;
- arms as flat polygons;
- a neck as one pale shape.

**First attempt, rejected.** Another agent's detail pass on Riku from behind added
ribbing, hems, seams, cast shadows and folds. I reported it as «much better». The user:

> «"Riku's back has already improved quite a bit": not even close does it have the same
> level of detail, nor is the character at the same level.» «Not even the walkman is the
> same.» «Can't you tell the agent who made the scene well to do the others?»

In full-size crops beside the hip view, the pass still had:
- a flat back with many identical fold spikes that read as noise;
- soft, wobbly shade edges instead of crisp cel edges;
- boxy sleeves, cone arms and a trapezoid neck;
- Mob's stand-in walkman.

Adding parts to a figure built another way does not reach a level that comes from how the
figure is built. Calling a pass «much better» because it beats the last one is the error
the hands skill already names.

**Under way.** The agent that built the hip view now draws Riku from behind (#05, #07) and
the headphones close-up (#08) with its own machinery. The walkman is `Walkman.draw` at
every size. The lesson is in
`style-cel-anime`, under «Detail»: one bar for the whole film, the best-finished view.

**The rebuild, first pass (`cast/rikufig.js`), not at the bar.** The hip view's agent
built Riku again from scratch:
- the back views (#05, #07);
- #08 with the approved three-quarter head as a card, a 3D body, headphones and Hand3 arms.

The user saw its stills:

> «He has a giraffe neck.» «And the orthopaedic arm.» «And the T-shirt's broken collar.»

Measured at 1:1 beside the hip view:
- **The neck.**
  - The style's head table puts the collar 0.55 W under the chin (W = the near eye's width). In #08 it is about 1.45 W, 2.6 times too long.
  - From behind, a thin column about 27% of the head's width shows between the hair and the collar: a mushroom on a stick.
- **The raised arm.** Two tubes with parallel edges, a straight-edged shade patch, an elbow cap, a wrist that doesn't narrow and a stiff bell sleeve.
- **The collar.** A pale skin wedge under the ribbed band reads as a tear.
- **Also short of the hip view:**
  - the back views' hair is a mop with straight streaks, not pointed locks;
  - the shirt is flat, with no seams, folds or stitched hems;
  - the headphones are flat orange buttons;
  - the hands are patches with sausage fingers.

The agent is fixing all of it, and the measurements go in its report. Nothing reaches the
user until the crops pass.

**Second pass.** At 1:1, three things now pass:
- **The neck.** The collar sits 0.58 W under the chin; the style's table says 0.55.
- **The collar.** It is one closed ring, with no wedge under it.
- **The back views.** The nape tufts reach the collar, the hair is in clumps, and the shirt has a crisp shade edge.

Three things are still off:
- **The raised elbow** is a round bulb. With the arm folded it should be the olecranon's corner.
- **The forearm** hardly narrows to the wrist.
- **The near shoulder after the drop** reads as a boxy pillar.

The three new grips need references:
- the fingers hooked over the cup at the collarbone;
- the palm holding the cup to the ear;
- the left hand letting go.

I asked the user for them.

**The user on the second pass.** They cropped the sheets themselves:

> «The headphones are detached. The T-shirt's collar doesn't go round the whole shirt. The
> T-shirt's sleeve isn't integrated with the shirt. The arm inside the T-shirt has a cut, and
> it looks as if the arm doesn't connect to the body. The shelf scene: trousers and T-shirt
> wrong, walkman wrong, the arm overlaid on the T-shirt; in other words, everything wrong. In
> general there's still a lot missing. And another thing: I can't say anything about the
> animation, because you don't show it to me.»

What each one points at:
- **The headphones.** The cup in his hand at the collar has no band joining it to the other cup.
- **The collar.** The ribbed ring stops at the near shoulder: only its front half is drawn.
  I passed it on a 2× crop of the front alone.
- **The sleeve.** It is a shape with its own outline stuck on the body. The style already
  says why: one outline round the body and its sleeves (round 8).
- **The raised arm.** It ends in a rounded stump inside the sleeve's opening, so it reads
  as unplugged from the body.
- **#05.**
  - The jeans are flat: not the hip view's jeans seen from behind.
  - The walkman is still the crowd kit's box.
  - The hanging arm is pasted over the shirt.

Two errors of mine:
- **I passed the collar on part of it.** I checked the front at 2× and never followed the ring round.
- **I showed stills of a shot whose whole point is a movement.** The 24–42 s stretch is now
  rendered as it stands and sent to the user moving, with the figure still under repair.

The agent has the list, the style's round 8 lessons and the hip view's jeans as the bar for #05.

**Third pass.** Every point the user raised on the second pass now passes at 1:1:
- **The band.** It now rests on the shoulders and climbs out of each cup's hinge. Before, it
  was hidden inside the shirt's shoulders.
- **The collar.** The ring shows on both sides of the neck.
- **The shirt.** Body and sleeves have one outline, and the armhole seam meets the shoulder seam.
- **The arm.** It comes out from inside its sleeve, under the rim.
- **#05.** The new figure is in place:
  - the hip view's jeans from behind, with yoke, pockets and stitching;
  - the shirt bloused over the belt;
  - the walkman on the belt.

What still reads wrong:
- **The raised arm** is lumpy (a knot at the elbow, a wavy forearm) and thicker than his build.
- **The falling hand** is a clenched fist.
- **The near side at 40.0** reads as one green mass.
- **#05:**
  - the hair is a mop at that size;
  - the left arm is a stick;
  - the shirt's shade is a blob;
  - the hand on the spines is a fist.
- **The grips** wait for the user's references.

The user sees this third pass moving (24–42 s). The agent does a fourth pass with an
element-by-element list against the hip view.

**The user on the third pass, moving.**

> «The details of the back shot are still deficient. Also the hand goes into no pocket, the
> elbow is cut by a line, the trousers are badly made…» «When he goes out through the door,
> he passes through it.» «The collar shows as if laid on top.» «He doesn't hold the
> headphones well. And a detail: he's supposed to be holding a bag xd» «This hand is turned
> over (dislocated).»

- **The door: fixed (mine).** Once he was beyond the front's plane, `door()` drew him behind
  the whole leaf, so the leaf's bar and sign crossed his arm and bag as he went out. The
  leaf swings out ahead of him, so it is behind him until the closer brings it back, and by
  then the pier hides him. He is now ordered by the side of the leaf's plane he is on: in
  front of it through `between`, behind it through `beyond`. Checked on frames 35.17–36.17.
- **The bag.**
  - My brief said the left hand keeps the bag. The agent's first pass had both hands go to
    the cups, and nothing held the bag.
  - The headphones go on one-handed now, as people do it: the right hand lifts the band over
    the back of his head, and the far cup follows.
- **To the agent, round 5:**
  - the one-handed lift, with a traced reference and the wrist within its range;
  - #05's left arm hanging loose, with no line across the elbow;
  - only the back half of the collar from behind;
  - the jeans built as the hip view's jeans seen from behind.

**PLAY: «When he presses the walkman, the finger doesn't press the button.» Fixed (mine).**
Two faults:
- **The finger sank into the walkman.** The index's pad point went on the key's top, but the
  pad sits inside the flesh. The end of the finger sank 4 mm into the walkman and was drawn
  over its face.
- **It aimed at the wrong part of the key.** The target was the key's middle. From a camera
  just below the walkman's top, that is over the key's receding side, past the ▶ on its face.

Now:
- the finger's lowest surface (the round end's centre plus its radius) goes on the key,
  over the front part of the key;
- the casing's outline clips the hand, so it hides whatever of the finger is lower than its
  top (`Walkman.silhouette`).

At 4× the fingertip sits on the ▶ key, and the key's face shows under it as it goes down.
The lesson is in the hands skill. `dev/play-press` marks the key's top and the fingertip.

**Riku's fifth pass, judged at 1:1 (1440 stills of 25.5, 34.54, 35.42, 37.3, 38.75).**
- **Fixed in this pass:**
  - the left hand holds the bag through #07 and #08;
  - the headphones go on one-handed, turning through a grip with the palm on the band, so the
    hand is no longer dislocated;
  - #05's left arm hangs with no line across the elbow;
  - from behind, only the back half of the collar shows.
- **Still below the hip view's bar:**
  - the back of the shirt is a plain green field, and the blousing above the belt reads as
    stains, not cloth;
  - the hair from behind is a dark helmet, not the front view's pointed locks;
  - the jeans are pale and flat in #05 and nearly black in #07, though they are the same
    jeans;
  - #05's hanging hand is a splayed claw, and its arm is a stick of one width;
  - in #07 the bag hand is hidden under the bag;
  - the shoulders are 2.5 cm too wide on each side;
  - the far cup doesn't trail the band.
- **Round 6 for the agent:** each of these, as a cel-anime drawing of that view (fold lines
  with hard shade wedges, the crown's clumps and shine, one jeans colour lit per shot, a
  traced relaxed hand). Delivered as a sheet of 1:1 crops beside the hip view and #08's
  front, and an updated hand check of whole frames.
- **The film now draws #05 with the same figure** (`RikuFig.draw` in `segments/shop.js`), so
  every view of Riku comes from one file. Checked pixel for pixel against the dev film.

**The user on round 5, watched moving (#05 at 25.6 s):**
- «In this scene the jeans still look poor next to the walkman scene.»
- «And the arm looks as if it had gone to sleep, instead of having the hand in the pocket
  (but done well).»

**My error.** The user's earlier note was «the hand goes into no pocket», and I briefed
the agent to let the arm hang. The note asked for the pocket fixed, not removed. This is
now in the hands skill (step 8).

**To the agent, added to round 6:**
- **The hand goes back in a pocket.** Traced on a photo of the view from behind. I expect
  the back pocket, the one that reads from this camera: the fingers in it, the pocket's edge
  stretched over the knuckles, the thumb outside, the elbow bent out to the side.
- **The jeans, side by side with the hip view's at 1:1.** #05's fall short in four ways:
  - the colour is a pale mint blue, not the hip view's grey-blue;
  - the shade is soft and airbrushed, not hard-edged cel shapes;
  - the legs are two tubes of one width, with no seat crease, no taper and no stacked hems;
  - the stitching doesn't read.

**The user on #08 (38.0 s): «When he puts the headphones on, the left cup overlaps the face.»**
- **What happens:** the far cup rises from his shoulder to his far ear in front of his cheek
  (37.67–38.0). It goes behind the head only once it reaches the ear.
- **My miss:** I read the lift on a sheet of 360 px thumbnails and noted only that the cup
  «jumps». I did not crop the drawings where it crosses the face.
- **To the agent, added to round 6:** order the cup by the side of the head's mid-plane it
  is on, and clip it by the head's and neck's silhouette while it is on the far side; let it
  trail the band; check every drawing from 37.0 to 38.6 at 2×.
- **Distilled:**
  - animate: anything travelling round a body is ordered by the body's mid-plane on every
    drawing;
  - review: scrub every drawing where something crosses the face or the outline at 2×
    before sending a stretch.

**Riku's sixth pass, judged at 1:1 and moving (24–42 s, rendered from a snapshot at 14bccca):**
- **#05:**
  - the left hand is in the back pocket, traced from a photo of that view: the fingers in,
    the thumb out, the elbow out to the side;
  - the jeans are the hip view's grey-blue, with hard cel shade, the seat's crease, the
    stitching and the folds behind the knees;
  - the shoulders are 2.2 cm narrower each side;
  - the back has cel structure: shade shapes, the spine, drape folds, blousing in folds.
- **#07:** the bag hand is seen. The fingers hook under the bag's bottom edge and the arm
  pins it to the ribs, traced from a photo of a board carried that way.
- **#08:**
  - the far cup slides up behind the jaw and cheek, a drawing and a half behind the near
    hand, and goes behind the head. I checked every drawing from 37.0 to 38.6 at 2×;
  - the arm drops from the ear in an arc to the side, the elbow leading, the hand slack;
  - the sleeve's inside no longer shows through the armhole at 39.17.
- **Sent to the user:** the hand check of whole frames (`dev/riku-arm3/handcheck6.jpg`),
  for approval before any final render, and the stretch moving with the song.

## Round 14 (in progress) · intro B: the title, the walk, the omens, night falls

**The plan.**
- Intro B is staged in brief.md, cut on bar lines.
- **The pans:** they look at the road's right side, so Riku's right side and the walkman face
  us. The road agent caught that my first spec contradicted itself (left fronts, towards −z
  and screen-right cannot all hold).
- **Who draws what:**
  - two set agents: the avenue's side pan and the station road; the level crossing, the
    train, the night road and the store front;
  - Riku's agent: his walks, from the front and in profile;
  - the lead: the title card and the credits.

**The title.** `I RAN` stamps in on bar 25's downbeat:
- a white flash drawing, the word too big, too small, then at size;
- the frame shakes for three drawings.
`(SO FAR AWAY)` slides in on bar 27. `アイ・ラン 遠くまで` is written in a character a drawing
on bar 28. Two fixes at 1:1:
- the subtitle's fat white keyline filled its counters;
- the Japanese line, white on the lit signs, was lost, so it is now ink on a white keyline.

**The crossing set, first pass, judged at 1:1 against the town and the avenue: below the bar.**
- An olive, grey-green murk lies over every night view.
- Flat vector planes stand where the rest of the film has gouache.
- Houses are dark planes with yellow rectangles. The train is flat panels.
- It put a second station at the crossing, and the road set has its own.
- Round 2 asks for:
  - a blue night with warm windows, the green light's glow local;
  - the town's painting functions;
  - the town's small true things;
  - one station shared with the road set.

## Rounds 15–23 (in progress) · the rest of the song, staged and handed out

Every section after intro B is staged in brief.md: verse 1 (round 15), chorus 1 (16), the
link (17), verse 2 (18), chorus 2 (19), the solo (20), verse 3 (21), chorus 3 (22), the outro
(23). Each has its block file in `segments/`. A shot whose place or figures are not drawn yet
is filtered out at load, and the film shows the leader there, never a stand-in. The places
are split by set among agents:
- `crossing.js`: chorus 1, the solo's barrier, the outro's dawn;
- `town.js`: the link, verse 2, verse 3's first light;
- `journey.js`: chorus 2;
- `night.js`: the solo's carriage, crane game, photo booth and rooftop;
- `air.js`: chorus 3;
- `videoshop.js` and `konbini.js`: the solo's interiors;
- `skyev.js`: the sky's events.

The figures are split between Riku's agents and Akane's.

**What the lead's reviews sent back so far (none of it shown to the user yet):**
- **Run fists:** a dark knot from behind; a dark dot on the far fist in the close shot; arms in
  a T on the skid; a flat paddle for the open hand at the skid's end. All are fixed, and the
  hand check went to the user (`out/show/handcheck-run.jpg`).
- **Postcard 1:** her eyes in the sky read as floating eyeballs. She is now light: a gradient
  map, a skin key, screen. His rim was all round him and read as a sticker; it now faces the
  store only. His shirt read as neon lime because the close shot used the crossing's grade; it
  now takes the road's own light.
- **Akane on the mat:**
  - grey tube arms (the «orthopedic arm» the user sent back on Riku) and a mitten hand;
  - two placements of the standing drawing instead of a walk;
  - a bell for a kneeling body;
  - the walkman unseen after the pickup.
  All of it went back.
- **Akane on the footbridge:** the camera was low by its stairs, so she was 25 px tall behind
  the parapet. The view is being reframed from further back on a longer lens, with the rail at
  her waist and him over the shoulder.
- **The mat's sightline:** from the store's doors the corner shop hid the road where he runs.
  The corner is now a coin parking, so he can be seen far up the road.
- **The walkman:** its fall moved from verse 3 to chorus 3, so that it lands by the store,
  where the outro finds it.
- **The store's hands (verse 1):** the rack's copy of the magazine wore another cover than the
  one in his hand; the 'stop' hand from behind had a hooked thumb. Both are fixed, and the sheets
  went to the user (`out/show/handcheck-store.jpg`, `handcrops-store.jpg`).
- **Riku sitting, standing and the pivot:** the postcard's arms were tangled because a hand that
  the chest hides was drawn over the shirt (now drawn before it, with `nearArm`), and the
  sleeve over the forward arm read as a band. Sent back with the rest of the agent's own list:
  head laid back, the tray reach, gaps between the standing fingers, the open mouth in profile.
- **The sky's events, wired:** the blocks had been written against a guessed API (an `inBeam`,
  marks in the wrong order, a beam aimed at a mark name). Now each block draws the set with the
  sky's layer (`SkyEv.sky`), then the column's far half, the figures and the near half, and
  lights the figures through `SkyEv.beamLight` over the set's own light. The three shadows on
  the crest come from the curtains' real directions (`auroraLight` plus `shadowShear`).
- **The late figures:** four more agents, each in its own file that extends `RikuFig` or
  `AkaneFig` without touching the figure agents' files:
  - `akanesolo.js`: Akane's views in the solo;
  - `pairnight.js`: the booth and the crane game;
  - `pairsky.js`: verse 3;
  - `pairair.js`: chorus 3.

  Where two figures meet (the walkman handed over, the headphones put on, her head on his
  shoulder, joined hands), one figure exports the world point and the other's hands go to it.

## Round 25 (user) · the characters are the worst: traced from target stills

The user watched the whole film's preview (`out/show/iran-preview.mp4`, 304.5 s with the song)
and answered with twelve stills generated with GPT from the film's own shots, redrawn at the
finish they want (kept in `private/refs/target/`, not in the repo):

> I generated references with GPT. In general the landscapes, although they have some flaws,
> above all in the scenes with movement, are not all bad. What is worst are the characters,
> that is why the references.

**What the stills show against our frames** (side by side, shot by shot): the sets hold up.
The characters do not: hair as one flat mass where the stills have slate light bands, no shade
shapes (under the chin, on the neck, on the cloth), bodies as mannequins with tube arms, few
folds, and faces off model. Twenty-four rounds of specs placed by eye did not close that gap,
so the method changes.

**The method: a target still is traced, not redrawn.** `engine/trace.py` reads a flat-colour
figure out of a still and writes a drawing file: every paint as a closed spec, the ink as centre
lines with their measured weight and free ends, the irises as their own small drawings.
`styles/cel-anime/trace.js` (`CelTrace`) paints it with the kit's pencil at the kit's weight, so
a traced figure sits in a shot with the same line as everything else. Named parts (eyes, mouth,
blush) move about their own anchors; the irises take the state `Cel.eye` takes.

**First shot: «His face» (#39).** `cast/cels/riku-close.js` is traced from the still of that
shot (35 paints, 70 shapes, 252 lines); `cast/rikucel.js` animates it as a held cel: the eyes
open and the irises shrink with `awe`, the mouth opens, the cel jumps for two drawings at the
hit, the blush fades in with a soft patch under its hatching, the rings run in the irises, and
the bead of sweat and the three ticks are drawn over it.

| Paint | Still | Film frame (print finish) |
|---|---|---|
| skin | `#e79b68` | `#d79f6c` |
| neck shade | `#c77c55` | `#be764f` |
| shirt | `#7a7941` | `#716e3f` |
| shirt shade | `#47492a` | `#444428` |
| hair | `#282726` | `#2c2d27` |
| eye white | `#ebbd8f` | `#dbb88f` |

The paints are the still's, turned back through the grade (`CelFilm.paint(c, 'print')`): the
still is a finished frame, and painted straight the finish cast it twice. What stays apart is
the look's white, lower than the still's.

**What the tracer got wrong on the way** (all found on the eyes at 4×, none visible in the wide
view): irises merged with the lashes into one dark blob; thin paint bands read as lines; the
outline eaten at the figure's edge; brown slivers along the hair; gaps at line junctions; the
whole face tagged as an eye. Each has its fix in the tool (table in the replicate skill).

**Second still: Akane's eyes, in «Her eyes» (#38) and «The rings» (#40).**
`cast/cels/akane-close.js` (38 paints, 117 shapes, 508 lines) with its recipe in
`akane-close.args`; `cast/akanecel.js` draws it. What this still asked of the tool:

- **A brown outline on a painted sky.** The flood from the borders went through the line
  (lighter than the ink threshold) and stopped at the night sky (darker than it). The
  background is now seeded by hand (`--bg`), the wall's lightness is a number (`--wall 40`),
  and where sky and line are the same dark the cut is a polygon measured under a grid.
- **Rays and a glow painted across both eyes.** The irises are not traced: pupil, dark top,
  amber base, fibres and the three lights are measured under a grid and set by hand
  (`CelTrace.iris`). The patches the rays coloured on lashes, whites and forehead go back to
  the paint under them (`--repaint`), their thin ends are erased (`--erase`), and the film
  draws the rays itself, on each eye's big light, when she looks at him.
- **A cleanup that made it worse.** One repaint's point lay on the face and turned all of it
  into eye white: the irises vanished. Patches over 4000 px are now refused, every repaint
  prints the size and the two paints, and three «specks» that would not go were lines.
- **Skin that went yellow.** The still's skin red (241) is beyond the print look's white
  (218) and was clipped alone. The paints now come down whole and keep their hue.

| Paint | Still | Film frame, clipped | Film frame, hue kept |
|---|---|---|---|
| skin | `#f1a982` | `#d8a982` | `#d79c77` |
| eye white | `#f7be98` | `#d9b999` | `#d9ac89` |
| hair | `#9e4320` | `#974325` | `#974325` |
| lash | `#472d21` | `#402c20` | `#412b20` |
| amber | `#e1892f` | `#d3852e` | `#d3832e` |

In «The rings» the eye is the same cel at 2.6×: the rings start on its measured iris, his
reflection in her pupil is his traced close-up, and the lights are the measured ones.

**What it shows up:** «The gust» (#37), the shot before, is still the hand-authored Akane,
and beside the traced close-up she is another girl (browner hair, another face).

**Not done yet:**
- The other stills' characters: Akane with the box («She turns» #36, and the gust), the
  carriage pair («The last train» #71), Riku from behind («The video shop» #5), the pair on
  the clouds («The cloud tops» #93).
- A traced cel has one pose. Every shot whose character has no still keeps its hand-authored
  figure until a still for it exists: the list goes to the user.
- No blink: a shut-eye drawing needs its own still or an authored lid (done in round 26 from the still's own lashes).
- The stills are also cleaner than our finish (deeper blacks, lighter grain). Noted, not changed:
  the user asked for the characters.


## Round 26 · Akane with the box: «The gust» and the turn before it

Third still (the medium shot in the shop). She stands in front of shelves, so no flood
separates her: the tracer cuts her out by colour from points given inside and outside
(`--cut`, `--fg`, `--bg`) and snaps the cut to her own outline. Recipe:
`cast/cels/akane-box.args`; drawing: `cast/cels/akane-box.js` (53 paints, 107 shapes, 366
lines); her module: `cast/akanecel.js` (`box`, `arrive`).

What had to be solved, in the order it showed up:

- **Eye whites lost.** In a medium shot the whites are a few hundred pixels inside a
  100 000-pixel cell of skin and were merged as «too small»: `--tones 12 --keep 120`.
- **A dark strand cut away.** A shade as dark as the line was taken for the outline: now
  only the rim of a dark mass is a wall, as deep as a line is wide.
- **The box's lettering.** Letters 20 px tall came out as smears: the label is blanked in
  the recipe (`--blank`) and set in type over the cel, on the box's slope, in the still's
  two colours; the strawberry's seeds are added the same way.
- **The gust with one drawing.** Locks in her hair's paints drawn behind the cel lift out
  from under the lee side and from behind her arm, and a field over the drawing bellies the
  lee side out, presses the windward side in and bends the stray hair on top
  (`CelTrace.draw`'s new `warp`). The first locks were straight spikes («a comb of thorns»);
  they are now curved, of different widths, overlapping.
- **The flinch showed the shelves through her eyes.** Leaving an eye's group out left a
  hole: the eye was a bay of the skin's outline, so no skin lay under it. The tracer now
  lays the paint round every named part under it. The lashes also stayed open (they poked
  out of the group's box): wider boxes. The shut eye is the still's own upper lash, turned
  over and laid where the lids meet.
- **The cut before.** «She turns» ended on the authored Akane and cut to the traced one: a
  different girl in the same place. The turn now lands on the cel: the back view at the
  cel's size, then the cel arriving off its place and leaning, eyes shut, with the hair that
  trailed the turn coming round over her face and swinging back. The first version of that
  hair was five parallel locks («bandages»); it is three wide ones overlapping into a sheet.
- **Two stills, two hair colours.** The close-up's hair is orange (`#a7441f`), this still's
  and every other reference's auburn (`#7f331f`). She is auburn everywhere now: the close-up
  takes this still's paints tone for tone, and her authored drawings in the rest of the film
  take them too (`REF` in `cast/akane.js`), dress, collar, ribbon and skin included.
- **Whites beside warm skin.** Keeping the hue darkened the near-neutral paints: the still's
  own white is now given to `CelFilm.paint` (`white`), and lands on the look's white.

**The hand** holding the box is the still's own, traced (four fingers on the box's edge,
the thumb behind it): it goes to the user as this shot's hand check.

**Still not at the stills' level:**
- The back view she holds for a second before turning is the authored drawing (no still of
  her from behind): one flat mass of hair with one shade.
- Every other shot of hers (the booth, the level crossing, the beam) has the stills' paints
  and the authored drawing.
- Left in the trace: the mouth's second tick, a 2 px ragged edge on the box's lower band.

**Next:** the carriage pair («The last train»), Riku from behind («The video shop»), the pair
on the clouds («The cloud tops»).

## Round 27 · Riku from behind: «The video shop»

Fourth still: the wide shot of the rental shop, his back to us at the shelves (the film's
own frame, redrawn). Recipe: `cast/cels/riku-back.args`; drawing: `cast/cels/riku-back.js`
(39 paints, 39 shapes, 170 lines); `RikuCel.back` in `cast/rikucel.js`; drawn by
`segments/shop.js` in place of the authored figure, which stays as the fallback.

A whole figure in front of shelves was a harder cut than Akane's medium shot. Six passes,
each found on the mask and not on the preview:

- **The gaps inside his arms and between his legs** were filled as holes of the figure: a
  hole a point of the set lies in now stays open, and a seed carries its own radius.
- **The head.** His hair is the same flat black as the shelves' shadows it crosses above the
  crown and beside the nape: the still has no edge there and no seed finds one. Everything
  round the head is taken away and the head is given by hand (`--add`), read point by point
  from a 7× crop with the darks opened up, where the hair's strokes of light, the tapes seen
  between its points and the tips of his neck show what the still does have.
- **Set given to him by colour**: a grey tape behind the knuckles, the shelf's edge and its
  shadow between sleeve, upper arm and forearm. One polygon along the ink.
- **The walkman's dark face** was a dark mass at the cut's edge and was left out: given by
  hand too.
- **Flat black hair**: its strokes of light are as dark as a line and were one paint with
  the black (`--darktones 3`). In the film they sank all the same: the still's black is
  L* 11.6 and the film's print stops at 17.7, so strokes at 23 ended three steps above it.
  Their paint keeps its step above the black the film has.
- **The tee's folds** came out as heavy black strokes: they are wedges of the shade's dark
  green, just under the lightness that makes a line ink (`--inkmax 28`). **The pockets'
  double stitch** came out as a wide pale band (`--fine`).

**In the shot.** The cel goes where the still has it and stands on the film's shelves as on
the still's: the hand is at the row, against the upright. His weight goes from his right
leg to his left as before, now as a field over the cel (pelvis across and tipped, shoulders
the other way, head leaning after, nothing round the hand), on twos. Of the green light he
takes only what it adds to the room's light.

**One Riku.** The insert that follows showed a hand in the authored skin (pale pink) after
the still's (tan). His authored paints are now the still's (`REF` in `cast/riku.js`: skin,
tee, collar, hair), as Akane's are. Ten frames of his other shots were looked at before and
after: nothing broke; he is tanner and his tee more olive everywhere, as on the references.

**The tracer** (`engine/trace.py`) gained `--add`, `--darktones`, `--inkmax`, `--fine`, seeds
with a radius and open seeded gaps. The three older recipes were run again: paints, lines
and eyes identical; the two close-ups gained the paint under their named parts (round 26's
change, not yet applied to them), and their shots render the same with it.

**The hand** at the row is the still's own (a closed hand seen from its back, a knuckle
raised): it goes to the user as this shot's hand check, with the cut to the insert, where
the same hand has its index on the spines.

**Still not at the stills' level:**
- His hair's outline is the still's where the still shows it and mine where it does not
  (above the crown, beside the nape): coarser than a drawn outline would be.
- His jeans in the authored shots are still the old blue-grey; the still's are a warm grey.
  Not changed until the other stills say which he wears outside the shop.
- The first fold line right of the spine is heavier than the still's.

**Next:** the carriage pair («The last train»), the pair on the clouds («The cloud tops»).

## Round 28 · the pair in the carriage, traced («The last train», #71)

Still on the user's note from round 25 («what is worst are the characters, that is why the
references»): the wide still of the carriage has both of them whole, she kneeling at the
window from behind, he sitting turned to her.

**The cels** (`cast/cels/riku-seat.js`, `akane-window.js`, recipes beside them). Both are
small on the still (a head of 130 px, hands of 40), so the still is read three times
enlarged (`--scale 3`). His: the face in three quarters with its iris apart, the hair with
its strokes of light, the tee with its gull and folds, both hands on his thighs with
fingers and nails, the belt, the jeans to the frame's bottom. Hers: the hair with its
strands and lights, both hands flat on the glass with every finger, the puffed sleeves and
cuffs, the dress with its folds, the calves, both shoes with their soles.

**What went wrong on the way, each found by looking:**
- seeds on the seat between his arm and his body only punched discs; the patch is opened
  by colour (`--gap`), and three of my first points were on his hair (10,885 px gone);
- the girder behind her left hand has the colour of her hair in shade: a fence down the
  hair's edge (`--fence`), measured under a 10× grid;
- at 3× the hair fell off the head (the cut's distances were in enlarged pixels);
- the file came out sixty times too small under a correct preview (a scale variable
  overwritten): the drawing's own bounds and eye are now printed and read;
- her right hand, calves and shoes were dropped (only the largest piece of the cut was
  kept): every piece with a point of hers on it stays;
- a lilac halo round her right hand, invisible on the preview's lilac ground (`--peel`);
- her left hand lost its outline after the gaps between its fingers: the ink bordering what
  is left stays hers;
- his far eye, five pixels wide, was a tangle: left as skin and drawn over the cel from the
  still read pixel by pixel.

**In the shot.** The still's seat is lower and its window taller than the film's set gave:
the carriage's camera takes the still's lens (`sets/night.js`: f 958, horizon at 603,
measured on the window), and the pair goes in at the still's own size. They take the
set's passing lamps on their paints, throw their shadow on the moquette as the still's
pair does, lean with the car's roll on twos (her hands stay on the glass, his on his
thighs, her hair's ends a quarter of a second behind), and he blinks once. She wears his
headphones (she has them from the pier to first light): drawn over her cel, and the
still's heart clip, which stands where the left cup goes, is left out.

**The kit** (`styles/cel-anime/trace.js`): `weight` (a small face's lines keep their traced
widths: at the kit's one weight his eye was a blot), `ride` (a named part with an iris
rides a field as one piece), `eye.line`. The four older cels and their shots render as
before.

**The tracer** (`engine/trace.py`): `--scale`, `--gap`, `--fence`, `--strokes`, `--peel`;
the cut keeps every piece with a figure point. The four older recipes re-run byte for
byte.

**The hands** (four: hers on the glass, his on his thighs) are the still's own, each beside
the reference's in `out/show/handcheck-train.jpg`: sent to the user as this shot's hand
check.

**Still not at the still's level:**
- his face is softer than the still's under the film's finish: the iris reads as a dark
  oval with one light, the blush's two strokes are lost;
- the strokes of light in his hair do not show in the film's print;
- the still's interior is amber and the film's cream: the pair keeps the still's warm
  paints on the cooler set.

**Next:** the pair above the clouds.

## Round 29 · the pair above the clouds, traced («Through the aurora», #92)

Target still 05 (the two of them hand in hand, coming at the camera over a sea of cloud
under the aurora) is the film's #92. The pair is traced whole as one cel
(`cast/cels/pair-air.args` → `pair-air.js`: 102 paints, 86 shapes, 1137 lines) and played by
`cast/paircel.js` (`PairCel.air`) at the still's own place in the frame.

**What the still asked of the tracer:**
- its outline is brown and has breaks in it. The cut looks for a figure's outline up to 13
  px outside the colour cut; through every break the search got out, and the sky was
  painted round both figures as a halo that wide. New option `--reach` (3 here): the colour
  cut's own edge stands;
- two faces 90 and 80 px wide: read at `--scale 3`, `--tones 12 --keep 150`. The four
  irises were first set by eye under a grid and came out a third too wide, with no whites
  (an iris is clipped to its eye's white: with none found, it does not paint). Measured
  again on rows of Lab values (a white here is a sliver one to three pixels wide, told from
  the skin by its low chroma), all four eyes have their whites, irises and lights;
- `--peel` at its usual 0.3 took off his neck and the end of his collar (small cells with
  much of their edge on the figure's): 0.5, and the two pockets of sky that then came back
  are flooded with `--gap`;
- her hair clip was a paint in one run and not in the next, and her open mouth traced as a
  red band over the skin: both are blanked in the recipe and drawn by hand in the module
  from the still read pixel by pixel (the mouth can then close on her blink);
- the lines between fingers, a pixel wide and lighter than the outline, are not ink to the
  tracer: her fist's three and the clasp's three are laid by hand from the still's rows;
- a seed placed from a crop of the preview landed on his sleeve and not on the sky (a hole
  in its corner), and each new seed changed the cut somewhere else (streaks of the aurora
  came in by his head). The mask and the lightness are printed as text before a seed goes
  in, and the late fixes use the options that touch only their own patch (`--gap`,
  `--blank`).

**In the shot.** One drawing is one stride, so they do not run: they come on in leaps, each
landing once a beat (hers half a beat before his), up and down whole on twos; her hair's
ends, her hem and his tee come a drawing late; she blinks once and her mouth closes on it,
he blinks a beat and a half later; a ring where each lands; the curtains' light on their
paints at half the rig's share (at the full share both faces went olive for four drawings).

**The camera, tried wrong first.** The two figures' feet and heights give a horizon (row
251 of 1080, an eye 1.62 m up), and the view was given that lens. The frame then had the
cloud sea up to the top quarter, their heads against cloud, and the aurora's far curtains
(laid out in shares of the frame for a horizon at 500) lying under the horizon as sheets
of glass. The still's own clouds put its horizon at about row 500: its figures and its
ground do not share one perspective. The view keeps its own lens (horizon at 500, their
heads against the night and the curtains, as the still has them) and the rings are laid
where each foot meets the frame.

**The hands** (the clasp and each one's free fist) are the still's own: whole frame and each
hand beside the reference's in `out/show/handcheck-pair-aurora.jpg`, sent to the user as
this shot's hand check with the clip and the comparison.

**Still not at the still's level:**
- his brows under the fringe and the rim-lit loose strands of his hair are not in the cel;
- the irises lose contrast under the film's finish (hers read amber with one light, his a
  dark oval);
- her hair prints wine-brown, as on her other cels, where the still's is a redder chestnut;
- the sky is the film's set, not the still's: paler curtains, no stars;
- a leap on the beat is not a run. A true run needs a second still, of the other stride.

**Next:** the stills not yet used (01 Riku at the window, 03 the carriage's other view, 07
the town under the aurora, 09 Riku in the store, 11 the avenue, 12 the bridge).

## Round 30 · Riku's eyes over the magazine, traced («The second look», #35)

Target still 01 (Riku close at the store's window, three quarters, looking off to his left) is
the drawing of this shot's face. Recipe `cast/cels/riku-window.args`, cel
`cast/cels/riku-window.js`, played by `RikuCel.window` in `cast/rikucel.js`.

**What the still asked of the tracer:**
- his hair is black with strokes of navy light, and the night street behind him is the same
  navy: the colour cut took street for hair. One polygon keeps the street right of his head
  out, and a flood by colour (`--gap`) takes each patch the polygon and a lit band of road
  left apart; the shoulders' edges are polygons two pixels outside their black line, measured
  column by column (a box cut 25 px into the shoulder, and two points of the set had been
  placed on the sweater: a hole in it);
- each iris's ellipse ends at the lash's lower edge. Run up under the lash, as the iris goes
  on the still, it is «eye white» in the drawing and took five pixels off the lash;
- the lash's grey shade on each white is a tenth of the white's cell, so it is kept as a
  paint by size (`--tones 12 --keep 150`);
- **a rim of the set round the hair.** The cut ends two or three pixels outside the figure.
  On the cel sheet's pale ground that margin did not show; in the shot, against the dark
  store, the window bar's cream was a white outline over his crown and the street's navy a
  blue one down his left. `--peel` took the cream off (a pale patch with the figure's edge
  along one side) and did not take the navy: it is as dark as ink, so it belongs to the
  hair's mass and comes out as one of its tones. `engine/trace.py` now peels that too: with
  `--peel`, `--darktones` and a `--wall` under `--ink`, a patch of the lighter dark with more
  than `peel` of its edge on the figure's edge goes, and a stroke of light inside the hair,
  with black all round it, stays. The seven older recipes re-run byte for byte.

**The shot at the still's framing.** The still is this shot's own framing with the magazine
taken away, so the cel goes where the still has it and the set's camera is the one that
moved: Konbini's `eyes` view takes a lens 1.42 times longer and its frame's centre is placed
(`cx`, `cy`, new to the view table) until the rig's eyes fell on the still's. The magazine and
its place follow the camera: its top edge crosses under his eyes, over the nose's tick, and his
hands are below the frame (no hand in this shot, so no hand check). The window behind him is
less soft than before (7 px, was 16): at this lens the softer one was a flat dark.

**Only his eyes move**, as in the genre's held close-up: page, her, page, her and held (beats
0, 1, 3, 5 of bars 62–63), each look two drawings on twos.
- On the page the irises go down and the upper lids come down: the lash and its shade are
  squeezed towards the row of the eye's corners (the corners stay), the skin follows them
  down over the white and the iris, and the lash is laid twice so it keeps its weight.
- The look that holds opens a little further from the lower lids, a drawing later, and its
  lights shimmer. Shrinking the irises for it (as `RikuCel.close` does) pulled each one out
  from under its lash and left a sliver of white over it: here the irises open with the eye.
- The navy paints (the hair's lights, the irises' upper halves) printed violet: the print's
  black is higher than their red and green, so only their blue stood above it. They keep four
  fifths of their step above the black instead, measured from the still's black to the
  print's, and the pupil shows again inside the iris.

Clip and comparison (reference beside the film, the three eye drawings): 
`out/show/riku-second-look.mp4`, `out/show/riku-second-look-compare.jpg`, sent to the user.

**Still not at the still's level:**
- the lashes come out about a third thinner than the still's under the film's finish;
- the iris is a whole ellipse that stops at the lash; on the still its top runs on under it;
- the set behind him is the film's store window, soft and dark, not the still's lit street
  with its signs (the user's note was about the characters; the sets were mostly accepted);
- the mouth and the neck's shade are traced and hidden by the magazine in this shot.

**Round 30b · the headphones had lost their black.** Found after the round was sent, while
enlarging the cel's collar for the next shots: beside each cup, where its black housing is,
the cel had a hole, and the band was gone between each shoulder and the neck. The headphones
are black and grey, the street's own darks, and the cut had taken them for street.
- Nobody saw it for two reasons, both about where the drawing was looked at. On the cel
  sheet's cream ground a hole in the figure is a pale band beside the cup, and reads as its
  rim catching the light. In the shot the left cup sits in the frame's bottom corner, and the
  dev scene's label covers the bottom 50 px of every frame.
- Put back from the still with `--add`: the pixels without colour (chroma under 9: the street
  is navy, the rack cream) that the cut had left out, opened by five pixels so a line of the
  set does not come with them, each patch two pixels into the figure. A first pass that
  followed the missing pixels exactly left slits a pixel wide between the patch and the
  figure, the joint's grey beside one became a cell with the figure's edge along it, and the
  peel took it for a halo.
- `dev/clean/scene.js` plays the film as `dev/introb` does, without the label: frames that are
  judged or shown are rendered from it.

**Next:** the stills not yet used: 03 and 04 (other views of the carriage and the video
shop, both already traced from their sister stills), 11 (the avenue, walkers a few pixels
tall), 07 and 12 (landscapes with no character).


## Round 31 · verse 2's three close-ups, traced («Her face in the light», «His face», «In his eyes»)

The three faces of verse 2 were still the authored rigs, the drawings the user called the
worst of the film. Both characters already had a traced close-up (still 08 for her, still 01
for him), so the round is about what a traced cel needs to play a shot it was not drawn for:
eyes that open, another light, a prop the story does not have there, a reflection inside an
iris. No hand is in any of the three frames (no hand check).

**«Her face in the light» (bars 94–96).** `akane-close` at the still's framing ×1.035, the
beam's column out of focus behind her, motes behind and in front.
- **Her eyes open, on twos, from bar 95**: shut and held, then four drawings (the lids just
  parted, a third, two thirds, open), then the open eye's lights shimmer. `AkaneCel.close`
  takes `lid` (1 open … 0 the lids meet … −0.35 shut) and draws the lid as a drawing of its
  own: the still's upper lash squeezed towards the lower lid, the skin laid where it has
  passed, and for the shut eye the lash turned over along the lower lid, its three flicks at
  each outer end pointing down. `dev/akane-lids/scene.js` is the five drawings side by side.
- **Which lines are the eye's.** Her fringe hangs over both eyes, so «the lines inside the
  eye's box» took strands of hair with the lash. A line is now told by the paints on its two
  sides (`CelTrace.sides`: hair on a side means it is the fringe's), and the lid is clipped
  to the face and the eye's own skin, so the fringe stays in front of it.
- Three faults on the way, each seen on the sheet: the lash thickened by laying it every two
  pixels came out as hatch stripes and fat spikes (now a pixel at a time, and only as much
  as the squeeze has thinned it); a sliver of white beside the half-open eye (the lid was
  being narrowed as it came down and no longer covered the white's side: it moves in y
  only); a two-point line indexed out of range.
- **The beam's light** is the scene's cold wash over the print's paints, and a dark paint
  takes less of it (the wash is scaled by the paint's own lightness), or her lashes and the
  hair's shade went grey-violet and the drawing lost its blacks.
- The hair at her sides lifts on a slow wave (a field that is nothing over the face).

**«His face» (bars 96–97).** `riku-window` from the top of his hair to under his chin, eyes
wide, the same cold light, his hair blown back by a field on twos, the night sky behind.
- **The headphones.** The still has them round his neck. In verse 2 the walkman is hers, so
  he has none: the framing ends above the cups, and what is left of the band beside his neck
  is skipped by what it is (`phones: false`: the band's two greys and the lines with a band
  paint on a side and no skin on the other).

**«In his eyes» (bar 103's second half).** The same cel at ×3.34 on its eyes, pushing in 3 %.
The aurora is painted inside each traced iris, over its tones and under its lights
(`eye.over`, new in `styles/cel-anime/trace.js`): the sky's curtains mirrored left to right
above the town's roofline with a few lit windows. The aurora's green and magenta are on his
skin, more of them on the whites.

**The kit.** `CelTrace` gained `eye.over`, each region's `box`, `regionAt(name, x, y)` and
`sides(name, line)`; `RikuCel.window` gained `at`, `look`, `tint`, `warp`, `phones`, `over`.
Checked against the commit before: nineteen frames of every shot that uses a traced cel
(«The second look» at its four eye drawings, the gust, her eyes, the rings, the video shop by
day and by night, the carriage, the aurora flight, the cel sheet) and the three shots beside
the new ones come out identical, pixel for pixel.

Clips: `out/show/verse2-faces.mp4` (the beam's end, her face, his face),
`out/show/verse2-eyes.mp4` (the train, his eyes), and before/after frames.

**Still not at the stills' level:**
- both faces are lit by one flat wash: the beam comes from above and the stills' drawings
  have no shapes of light and shade for it (a rim on the hair, a shade under the fringe);
- her two half-open drawings hide the pupil's upper half behind a lash of full weight, where
  a drawn inbetween would thin and lift the lash;
- hair moves as a field bends it: no lock leaves the mass or changes drawing, so on his
  spikes the gust is a lean, not a blow;
- the roofline in his eyes is a generic one, not the town as it lies in front of him;
- under the film's finish the lashes are still about a third thinner than on the stills.

**Poses with no still yet** (each needs its own reference to be traced): a second stride
for the run above the clouds (#92) and «The cloud tops» (#93), Riku laughing, the pair in
profile for «The look», Riku with the headphones on his ears and his eyes shut for intro B.

**Next:** «Her first music» (#70) with `akane-close` at night, his headphones on her.

## Round 32 · «Her first music» (#70), traced, with his headphones on her

Bars 115–117 were the authored rig at night (a small bust in front of the aurora). The shot is
now `akane-close` (still 08) at the still's framing, at night, wearing the headphones he gave
her in the shot before. No hand in frame (no hand check).

**The headphones are drawn on the traced head** (`AkaneCel.close`, `phones: { light, sway }`,
in the still's pixels). The still has none, so they are built from what the still does give:
- her head is turned a quarter to screen left (the far eye is 0.73 as wide as the near one),
  so of the pair only her left ear's cup is seen, from in front and a little from outside:
  the foam's edge against the ear, the housing's side, its back as a narrow ellipse. The cup
  is a cylinder on the ear's axis, each of its sections an ellipse at its depth; its size is
  the reference's (the housing on still 01 is 0.26 of the head's width), and the lobe shows
  under it;
- the band is the arc of the plane through both ears, from the cup's joint over the hair and
  out of the frame's top (the crown is above the still's frame);
- **her cloud clip stood where the band passes.** It stays, pinned over the band as on the
  model sheet: the clip's paints and its lines (told by the paints at their sides) are drawn
  a second time over the headphones (`only`);
- the lead hangs from the cup and swings a quarter of a beat after her hair.

**The night.** The set's own light for this shot was made for the rig's pale paints; over the
still's paints it turned her skin yellow and the hair's lights red. The traced paints take
the night as a dimming, a little cooler, and a tenth of the way to the sky's blue-violet.

**What moves**, all on twos: her lids a little lowered for two drawings, then open and wide
on the first note (two drawings), the lights of her eyes shimmering from there; the rings run
once out through her irises; the hair at her side stirs and lifts on every beat; the lead.

Checked against the commit before: «The gust», «Her eyes», «The rings», «The last train» and
«Her face in the light» are identical, pixel for pixel.

Clip `out/show/akane-first-music.mp4`, before/after `out/show/akane-first-music-before-after.jpg`.

**Still not at the stills' level:**
- the sky that filled the old shot is a strip at the frame's left: the still crops her crown,
  so the cel cannot be framed wider, and the aurora is mostly behind her head;
- the wide shot before it (#69, the pier) still has the two rigs, a few dozen pixels tall,
  and her hair there is the rig's maroon: the cut to this auburn close-up shows it;
- her mouth is the still's smile through the whole shot (the old shot opened it on the note);
- «First light» (bars 132–133), where she takes the headphones off with both hands, is still
  the rig: it needs hands and a still of its own.

**Next:** the remaining shots with no still (see round 31's list), and the committed render.

## Round 33 · intro B's «His face», traced: his eyes shut, the headphones on his ears

Bar 35 (57.7–59.4 s) was the rig's bust on the station road. It is `riku-window` (still 01)
now, from the top of his hair to his collar, walking with his eyes shut and the headphones on.
No hand in frame (no hand check).

- **His eyes shut** (`RikuCel.window`, `shut: true`): the white, the iris and the eye's own
  lines are left out (the skin is under them) and the still's upper lash is turned over
  along the lower lid, its ends up at the corners and its middle down where the lids meet,
  laid twice so it keeps its weight. The crease above each eye is the still's and stays.
- **A small shut smile** in place of the still's open mouth (`mouth: 'smile'`: the mouth's
  group skipped, one line where it was).
- **The headphones worn.** `cast/phonescel.js` (new) is round 32's cup, band and lead as one
  piece for both close-ups, mirrored for the ear that is turned to us (his right: his head
  is turned a quarter to screen right). Its paints are the still's own pair, which hangs
  round his neck: that pair is out of the frame and its band skipped. The housing takes the
  still's dark grey, not its black: on his black hair a black cup is only its foam. The band
  goes up over his hair and under a lock near the crown (the lock is laid over its end in
  the hair's black).
- **He walks**: the whole drawing dips on every beat and his head nods forward about the
  base of his neck, on twos, lowest a little after the beat as the rig's nod was; the lead
  swings after it. The street behind is the shot's own soft pan.

Checked against the frames before the change: «The second look» at its four eye drawings,
«His face» and «In his eyes» of verse 2, «Her eyes» and «The last train» are identical, pixel
for pixel; «Her first music» after the move to `phonescel.js` differs by at most 4 levels (the
housing's light, placed by the cup's radius now).

Clip `out/show/riku-walk-face.mp4` (with the pan before it), before/after
`out/show/riku-walk-face-before-after.jpg`.

**Still not at the stills' level:**
- he is one drawing: the nod turns his head and his collar together, and his hair does not
  bounce with the step;
- the wide pans on both sides of this shot are still the rig, in profile, a few hundred
  pixels tall, in a T-shirt: the close-up's sweater collar is the still's;
- the band meets the hair's lock in a straight cut where a drawn lock would curl over it.

**Next:** «Postcard 1» (bar 80), where her eyes in the sky are still the rig's close-up; the
shots with no still (round 31's list); the committed render.

## Round 34 · «Postcard 1» (bar 80): her eyes in the sky are the traced close-up

Bar 80 (131.7–133.4 s) is the band's stop: the road at night as a painting, her face in the
sky as a light, him in the foreground. The face in the sky was the rig's close-up (two ovals
and a zigzag fringe). It is `akane-close` (still 08) now, put through the same map from
values to the sky's light. No hand of hers in frame; his raised fist is the rig's, unchanged.

- **Placed by measurement.** The drawing's eyes are 390 apart; the sky between the eaves,
  right of the pole with the transformer (x 573 of 1440), is 590…1030 wide at the eyes'
  height. At 0.66 both eyes are whole and the pole stands clear of the left one (the rig's
  far eye had the pole through its middle).
- **A value map needs values the still does not have.** The map sends darks to nothing and
  lights to a pale blue-violet. Two things in the traced paints break it:
  - the whites of her eyes and the lights of her irises are the still's peach, one tone off
    her skin, so the eyes were no brighter than the face: both are the vision's white here;
  - her hair is as dark as her lashes, and the fringe hangs to her eyes, so the lashes had
    nothing to be dark against: each hair paint is given a value of its own under the
    skin's (its lights above its shades), which leaves the lashes, the pupils and the line
    as the only nothing.
  Both go through `AkaneCel.close`'s `tint`, by paint; the pixel map is the one the rig had.
- **She looks down the road**, at him (`look: [-8, 10]`); the stars in her irises and the
  two cross stars on their lights follow the irises (`visionEyes`).
- The blush is left out (a warm paint would be a grey smear of light on each cheek).

Checked against the frames before the change (960 px, the commit before, seven frames of
chorus 1's other shots): identical, pixel for pixel; bar 80's frame differs, as it must.

Clip `out/show/postcard1.mp4`, before/after `out/show/postcard1-before-after.jpg`.

**Still not at the stills' level:**
- he is the rig: a head with no face turned away, a fist with no fingers drawn, flat
  trousers. No still has him running at the camera looking back, and this is the chorus's
  held picture;
- her face is one drawing held for a bar: only the two cross stars move (on twos);
- the nose is the still's tick with its shadow: in the sky, at this size, it is a small
  dark mark on its own under the eyes.

**Next:** a whole-film render for `render/` (the committed one is round 12's, 0–34.5 s); the
shots with no still (round 31's list, and bar 80's runner).

### Round 34b · the whole film rendered for the first time since round 12, and what it showed

The committed render was round 12's (0–34.5 s). The whole film (304.5 s, 7308 frames) is
rendered from `dev/clean` in six parts, three at a time (about 65 minutes on four cores at
960 px), joined, and looked at two ways: a contact sheet of one frame per shot, and a scan of
every frame (`dev/scan.py`) for flat frames and for flashes of one to four frames.

Found and fixed before anything was shown:

- **«Out» (120.96 s): four frames of flat green, then flat grey with a band.** Riku runs out
  of the store past the camera, and beside the lens his body, a few centimetres in front of
  the eye with no near plane, projected as a frame of shirt and then a frame of jeans (two
  drawings on twos). No still of any round had landed on them; the sheet showed one odd cell
  and the scan named the four frames. He is not drawn nearer than 1.2 m to the eye
  (`chorus1.js`: `NEAR`), where he is out of the frame already.
- **Under the bridge, «Nobody», «The cloud» (133.5–150 s): Riku pale as a ghost.** Sitting
  against the vending machine he is inside its light, and the set's light is a wash towards
  the lamp's colour: it lifted his black hair, his line and the shade on his shirt to a pale
  grey-green. The wash is scaled by each paint's own lightness now (`link.js`: `keepDarks`):
  lights take the set's light whole, darks a quarter of it. His hair is black again.

Both stretches re-rendered and spliced in by frame number; the scan of the finished file
reports the opening's fade, «White» and the two leaders, and no flash.

**What the whole film shows that the clips did not:**
- two holes of leader: «He laughs» (268.5–270.2 s: no drawing of either of them laughing,
  and no still to trace one from) and «The greengrocer» (280.1–285.0 s: drawn, and held back
  until its hand sheet is approved);
- the traced close-ups cut to and from the rig everywhere: the walks and runs (48–130 s),
  the link under the bridge, the pier («The headphones»), the solo's five places («The crane
  game», «The video shop», «The ice-cream chest», «The crossing», «The rooftop»), «First
  light», «She fades», «The look», «The cloud tops». In each of them the faces are the rig's
  (flat ovals for eyes, no lashes, pale skin), a different pair from the close-ups';
- «Light in his hand» (228 s) is an arm drawn as a tube with a fist on its end;
- on «Nobody» his shirt still carries two dark bands from the collar down that read as
  braces, and his trousers are the pavement's grey.

`render/i-ran.mp4` is the whole film at 960 px, silent (the song is the user's file and is
not committed); `render/strip.jpg` and `render/i-ran.gif` are cut from it. The copy sent to
the user carries the song (`out/show/i-ran-film-r34.mp4`, not committed).

**Next:** stills for the poses the rig still plays (listed for the user: the pair standing
side by side at night, the pair in profile, Riku running towards the camera, Riku walking in
profile, Riku sitting against the machine, both laughing), then each traced into its shots.

## Round 35 · the film after the user watched all of it: the finish, the star, the streets, and where the characters stand

The user watched the round-34b film and sent nineteen screenshots with this (translated):

> There are still many deficient scenes, mainly the characters, and details of the sets. In
> general every character shot that has not been touched is bad: deformed bodies, deformed
> faces, the movements and the movements against the set, when they run, everything, very
> deficient. The only thing that came out well were the faces you copied. Several details to
> change: the comet (the shooting star) will fall in a straight line; we are going to reduce
> the filter a lot, so that it is more like the ChatGPT references; there are movements that
> are wrong, for example when they run and look bugged; transparent streets; cats that float;
> many errors. It is important to do it well and to go into detail.

The screenshots: «The door bell», the profile walk past the vacant lot, «Past the station»,
«The tape», «The convenience store», «The doors», «The aisle», «Her back», «The run», «Under
the bridge», «The can», «The cloud», the run past the bus shelter, «The crane game», «The
crossing», «The video shop», «The ice-cream chest», «She fades», «The curve of the world».

### What was wrong, and what was done

| What the user named | Cause found | Change |
|---|---|---|
| «Reduce the filter a lot, more like the references» | The film ran the `print` look: black lifted to 0.16, white pulled down to 0.86/0.73/0.62, grain 0.0156, chroma blur. Measured on the twelve reference stills (flat blocks of 16 px): black 0.04–0.09 and neutral, the lightest flat paint a cream 0.93–0.98/0.83–0.86/0.68–0.79, std inside a fill 0.003–0.006, crisp lines | A new look `cel` in `styles/cel-anime/film.js` (full contrast, a paper's warmth in the whites, a quarter of the grain, sharp, no glow, no fringe), and the whole film on it: the scenes, the cels' and the figures' paints, the sets' targets |
| «The comet will fall in a straight line» | The star went into a cloud, lit it, and floated down like a feather | One straight line at one speed from the frame's top right to behind the roofs (`segments/open.js`); the cloud's hold, its inner light and the feather's float are gone |
| «Transparent streets» | **The journey's four worlds were painted into the walk's pans.** They were registered for the pan rigs with a span and no list of rigs, and the walk's rig names no worlds, so a rice field, a sea wall and a railway fence stood on the far lane of the avenue and of the station road, the road showing between them; their skies lay over the dusk's. In the film since round 24 | `sees(rig, world)` in `sets/avenue.js`: a world with `rigs` is seen only by those. The pans are a dusk again, the road whole |
| (the same, at night) | The night's grade spreads a painting's values threefold and its local contrast as much again: the road's wear came out of it as cream blots on a dark ground | The pans' night ground is drawn in round the tar's own value before the grade (`NIGHT_ROAD` in `sets/road.js`): one slate tone, the lamps' pools over it |
| «The doors»: bicycles and capsule machines one sees through | Wheels and frames were hairlines; the globes were alpha veils | Bicycles in solid pieces (tyres, rims, spokes, mudguards, tubes, basket with a ruled mesh), opaque globes with capsules, the two bicycles half a metre apart in depth |
| «The doors»: a pale edge round him | A rim of light laid along his back covered his ink line with a pale one | No rim (`VIEWS_LIGHT` in `cast/rikufig.js`): the stills have none |
| «Cats that float» | The station's wall cat sat 5 cm over the wall's cap; the video shop's cat sat on her lap, which the camera does not see from behind her, so it stood in the air in front of her, stretched tall | The wall cat on the cap; the shop's cat on the floor against her knee, sitting as a cat sits, her hand on its head, her other hand on her thigh |
| «When they run and look bugged», «the movements against the set» | **Two clocks in one shot.** In the journey's runs his legs were counted on twos from bar 105 and the camera on twos from each bar's own first frame: in three bars of five the two were one frame apart, so the ground jumped a whole drawing's worth (108 px of 1440) on the frames his drawing held, and the next frame he caught up. Twelve times a second. A contact sheet at 12 frames a second samples one clock only and shows nothing: round 34's check of the runs was made that way and passed them | One clock for the legs and the ground (`segments/chorus2.js`). Found by measuring consecutive frames (the set's shift and the figure's, pair by pair), then by `dev/clocks.py`, a new scan of the whole film for stretches where one part of the picture moves on the frames another part holds |
| (the same, in the walk) | The walk's pans slide the painting on ones, at his speed, and held his legs for two frames: the planted foot slid 6 cm along the paving (24 px of 1440) and back on every drawing | A walk the camera follows is on ones (`walker` in `segments/introb.js`): with the ground held still across eight consecutive frames, the planted trainer stays where it is. His nod, hair and lead stay on twos |
| «Deformed bodies, deformed faces» | Every shot that still runs on the rig | «The crane game» and «The crossing» redrawn from the traced stills (below). The rest stand as they were |

### The night under the new finish

The night sets (the crossing, the store's road, the bridge) still ask their ramp of the
`print` look: a leftover found while the film rendered. Rendered both ways on four night
frames and set beside the user's night still (the town under the aurora): asked of
`print`, the night under the clean finish is a deep saturated blue-violet (mean saturation
123–160 of 255; the still: 135); asked of `cel` it lands on the ramp's own blue-greys
(75–98), a grey night beside the still. Kept as it is, and written down as a choice
(`LOOK` in `sets/crossing.js`).

### The two shots redrawn from the stills

- **«The crane game»**: her from the still of her with the box (cut above the box, which the
  prizes' pile stands in front of), him from his close-up turned over to face her and the
  claw; her eyes shut in a smile from the drop on. No hands in the framing.
- **«The crossing»**: the two of them from the still of them hand in hand, enlarged 1.9
  times, the bar across their hips. Three things an enlargement of a small tracing needs,
  all found by looking: the line's weight scaled with it (`weight`), or a pale gap opens
  beside a thin line; the still's own rim of light taken off (`rim: false`); and the lines
  of colour kept dark under the set's light, with the hair (`keepDarks`), or the train's
  light turns them into a pale edge. The lollies went with the rig: no hand to hold them
  has been drawn and approved.

### While the film rendered: three questions from the user

(translated)

> I would like to know what you are doing. Mostly so that you do not start making
> improvements that do not improve anything.

> What do you base it on, to know that you have fixed it?

> This malformed arm [a frame of «The tape»], have you fixed it? Does the character, in
> scenes without references, look like the references? I doubt it, honestly.

Answered as they came: a list of what was done and what was running; for each fix, what
was measured and on how many frames, and what had not been checked yet (the run: four
consecutive frames at one moment; the walk: eight at one moment), with the two strips of
consecutive frames, before and after, sent at once; and no: the arm of «The tape» is as it
was, and the character in the shots without a reference does not look like the references.
A plan to thicken the rig's arms against the pair's still, started during the wait, was
dropped there: ten rounds of such changes are what the user calls improvements that
improve nothing. The shots without a reference need a reference each (listed to the user,
with the two ways to get them: theirs, or a paid generation priced with an estimate and
not run).

### After the first half: «I only see the comet fixed»

The first half (0–153 s) went to the user with the song. Their answer, and a note sent while
it rendered:

> I'm getting the references with GPT.

> From the render you sent I only see the comet fixed; the rest is still just as bad, that
> is why I was telling you. You cannot fix something if you do not know how to find the
> errors.

So the round's other changes (the finish, the two clocks, the cats, the street) do not show
to the person the film is for. Two things were done about that, and neither is a change to
the film.

**1 · What «the filter» is, measured against the references.** The same frames in four
versions (`dev/finish-test/`: the film as it is; without `CelFilm.post`; that without the
gouache of the backgrounds; and, by an edit of the look that was not kept, the look with no
softening and its saturation at 1.6) beside
the still each set was painted from. L\* percentiles (2/25/50/75/98), Lab chroma (mean /
90th percentile) and the variance of the Laplacian at 960 × 720:

| | L\* | chroma | edges |
|---|---|---|---|
| reference, the bridge | 29/42/48/57/75 | 25.5 / 46.1 | 700 |
| film at 9.5 s, round 34 | 40/51/55/59/68 | 16.5 / 26.2 | 36 |
| film at 9.5 s, now | 39/54/59/65/77 | 15.8 / 27.0 | 132 |
| … no softening, saturation 1.6 | 40/55/60/66/77 | 22.2 / 37.5 | 155 |
| reference, the avenue | 18/37/48/63/82 | 22.4 / 41.5 | 1692 |
| film at 21.2 s, now | 18/35/45/60/80 | 13.9 / 28.2 | 293 |
| … no softening, saturation 1.6 | 19/36/46/61/81 | 18.6 / 40.2 | 345 |

What this says:

- The look's ends are the references' ends: the brightest and darkest 0.3 % of the twelve
  stills are #ebd4be–#fceab7 and #0a0b0d–#453834; the film's are #e3cdb1–#f2d5b1 and
  #10181c–#57463d. The references are cream-white and lifted in the blacks themselves.
- Taking the softening out altogether adds 15–20 % of edge energy; the references have
  two to five times the film's. The difference is not blur: it is how much is drawn (their
  line is heavier and darker, their paint has dense detail), which is the sets and the
  figures, not the finish.
- The day sets are pale: 0.6 of the references' chroma, and lighter in the mid tones (the
  bridge: L\* 59 against 48: its sky has no purple top, its clouds no dark underside, its
  water no dark with orange on it). Saturation 1.6 in the look brings the day sets near and
  breaks the night (under the bridge at 135 s: chroma 32 → 52, against 32 for the user's
  night still), because the night was painted for a look of saturation 1. The colour is
  each set's palette, to be corrected set by set against its still, not a number in the
  look. The traced figures do not move either way (`CelFilm.paint` inverts the look): skin
  #dfa37f against the still's #e0a47f.

The look was left as rendered. The softening is not what the user sees, and a film
re-rendered for it would be one more change they cannot see.

**2 · The character shots beside the references, with what differs written down**, for the
user to correct the list (`out/show/r35-list-1.jpg`, `r35-list-2.jpg`: sixteen shots of
the rig under eight of the stills). By eye, on frames at 640 px:

| Shot | What is wrong against the stills |
|---|---|
| «The counter» (31 s) | The arm that lays the card is a tube from the top of the frame: no elbow, a forearm that thins to the wrist, a flat hand with four sticks; the arms are pale pink, not his skin |
| «The door bell» (35.5 s) | From behind: a small head, hair a flat brown shape (the stills: blue-black, in big pointed clumps, wider than the neck by a head), an elbow that juts out as a triangle, a jumper and jeans with no folds or seams (the still from behind has both) |
| «Headphones on» (38 s) | The built face: eyes about half as tall as the stills' against the face, a long chin, brown hair; the headphone's cup floats beside his neck on a stalk; the raised arm has an upper arm twice the forearm; the jumper is shaded in blots |
| «The road» (62 s) and the walks | A mannequin in profile: a helmet of hair, a straight back, an arm that hangs as a stick with a fist, legs as tubes with one crease |
| «The tape» (75 s) | The arm the user sent back: a boneless tube, a paddle of a hand, fingers without joints, an orange skin no still has |
| «The aisle» (95.5 s) | Front, whole body: stiff and symmetric, the headphones read as orange shoulder pads, arms as sticks, a face of dots |
| «Her back» (99 s) | The shot shows no back: a blurred magazine cover and a bag fill the frame, and she is a brown dome behind a shelf |
| «Time stops» (116.5 s) | Two dolls a tenth of the frame tall, feet together; her dress is a cone |
| «The run» (122.6 s) | Profile close-up: a small eye, no bridge to the nose, a thick neck, a black slab down the jumper, a forearm that bends without an elbow |
| «She picks it up» (126 s) | From behind, kneeling: her hair is one flat brown slab (the stills: red-orange, in strands), the arm a thin tube out of its side, the skirt a cone with a zigzag hem, and the strip she kneels on reads as a rug |
| «Under the bridge» (135 s) | He leans on the machine in one stiff line, as if falling against it; a silhouette with no drawing in it |
| «Nobody» (139.5 s) | The built face again, with grey-green hair; the forearm starts at the wrong place; the knee is a tan triangle; no neck |
| «The world changes» (180 s) and the journey's runs | A tall thin figure with a small head; she waits as a small doll with a face of dots |
| «The video shop» (204 s) | He stands as a thin dark figure with no face; her dress is saturated blue (it is mint in every still); her arm to the cat is a long pale tube |
| «The ice-cream chest» (207 s) | Both built faces; her arms are twice her torso and end in flat hands |

The same six faults run through all of them: the head too small for the body and the eyes
too small for the head; the hair a brown helmet; limbs as tubes without elbows, wrists or
knees, and hands as mittens; clothes with no folds, or shaded in blots; a line thinner and
paler than the stills'; a skin that changes from shot to shot. None of it is corrected by
adjusting the rig: each of these shots is replaced by a tracing when its still exists.

### The whole film, rendered and scanned

Six parts at 960 px and 48–81 s again after the walk went on ones: 7308 frames
(`render/i-ran.mp4`, silent; sheets in `review/sheet-1.jpg` and `sheet-2.jpg`).
`dev/scan.py`: no flashes; flat frames only at the fade in, «White» and the two leaders.
`dev/clocks.py`: none of round 34's two stretches (the ground moving on the frames the
runner held, 176–181 s); the seven it flags are a layer of light or a zoom on ones over a
drawing on twos, looked at on consecutive frames (`review/auto.md`). Every shot renders;
the sheets were looked at shot by shot. What they show is the table above: the film's
character shots are the rig, except the traced ones.

### What is still wrong (seen on the frames, not fixed)

- **The day sets are pale against their stills** (the river with the bridge, the avenue):
  0.6 of their chroma and lighter mid tones, and far less drawn in them (measured above).
  Not corrected: the user rates the landscapes above the characters, and it is each set's
  palette, region by region, not the look.
- **Every profile walk and run** («The walk», «The road», «The run», the journey's runs,
  the pair's run): the rig. Their motion against the set is fixed (above); the figure is
  not (arms without volume, thinner than the pair's still draws them, a narrow chest, a
  sharp elbow). No still shows either of them in profile, so there is nothing to
  trace.
- **«The tape»**: the arm the user sent back («this malformed arm»): untouched. A hand and
  a forearm in close-up are traced from a reference of that view, never built (skill
  **hands**); there is none.
- The rig also in: «The door bell», «The tape» (the hand), «The convenience store», «The
  aisle», «Under the bridge», «The can», «The cloud», «The video shop» (him), «The
  ice-cream chest», «She fades», the photo booth, the pier, «The curve of the world».
- «The crossing» is an enlargement: its lines are coarser than the close-ups', and a thin
  pale edge is left on a few outer contours.
- The leader holes («He laughs», «The greengrocer»: gated on the hand check).

### Lessons

- **A film is shown with the finish its references have.** The `print` look was built from
  frames of a tape; the user's references are clean scans. Measure the references' black,
  white and grain before choosing a look, and put the film on that.
- **A shared registry needs an owner on every entry.** One world list served every pan rig,
  and a world added for new rigs was painted by the old ones too. A fault of this kind does
  not show in any one shot's dev scene: it shows only in the scene that loads everything.
  After adding to a shared list, render the oldest users of it in the whole film's scene.
- **«Transparent» is what a viewer calls a veil or a hairline**: paint at alpha under 1 over
  something else, a prop drawn as thin strokes, or a second painting laid at part strength
  over the first. Props are solid pieces; anything see-through is glass, drawn as glass.
- **A thing sits on what the camera can see holding it.** A cat on a lap seen from behind
  floats. Seat it where its support is in the picture.
- **An enlarged tracing takes its line with it**, and loses the light of the still it came
  from before it goes on another set.
- **Motion against the set is checked on consecutive frames.** Every other frame is one
  clock of a film on twos: it cannot show two clocks out of step, nor a foot held while the
  ground slides. Measure pairs of consecutive frames (what moved, by how much), and scan
  the whole film for it (`dev/clocks.py`).
- **Everything that touches in a shot counts its drawings from the same frame**, or is on
  ones. `twos(t, at)` with a different `at` for the figure and for the camera is two films
  laid over each other. And a walk in a follow pan goes on ones, as the pan does.

## Round 36 · the user's 107 reference stills, every shot traced whole into a plate; rejected: «copying the landscape has made everything lose its life»

The user generated a reference still for every shot of the film (107 stills, 1448 × 1086, made
from frames of the round-34 film as layout, with a `planos.json` giving each one's shot, time and
prompt) and sent them as one archive. While the work was being set up they added (translated):

> I would say we split the work among Opus agents so as not to burn Fable. There are some minor
> details, different shoes and small details of context that change from one to the next, but
> well, in general they are fine.

The stills are private (`private/refs/full/`, not in the repo). The round read them as the film
itself (round 35 had ended with «the only thing that came out well were the faces you copied»,
and the lead took a still for every shot to mean every shot copied whole). That reading was
wrong; the verdict is at the end of this round.

### The method: plates

Each shot is its reference still **traced whole**, set and characters, into a *plate*
(`tools/plate.py` → `plates/NNN.js`, painted by `cast/plate.js`):

- the still's grain comes off (a gentle bilateral filter), an anime segmentation model
  (isnet-anime) cuts the figures out, the background is painted in behind them (Telea), and each
  layer is traced by vtracer into stacked closed shapes of one colour each, stored as base64
  varints in quarter pixels and clipped to the layer's outline;
- a recipe beside each plate (`plates/NNN.args`) keeps its whole command: polygons that are or are
  not figure, parts split off to move on their own (`--split head:…`), regions as layers of their
  own (`--layer`, `--wand`), detail per layer;
- a shot (`shots/<key>.js`) photographs its plate with a camera (`Plate.cam`) and moves layers as
  cels: a slide, a turn, a breath on twos, a blink drawn inside the eye's opening (`Plate.lid`),
  lights and weather in code over it. `plates/timeline.js` gives the 113 shots their times (107
  stills; six shots with no still of their own reuse a neighbour's plate at another framing).

The rig, the sets and the segments are not loaded by the plates film (`dev/plates/film.js`,
`dev/plates/scene.js`).

### First pass: nine Opus agents, one batch of about thirteen shots each

All 113 shots were written and checked by their agents against the stills (`tools/platecheck.py`:
first, middle and last frame beside the reference, mean abs diff of the first). Their reports
agreed on what was wrong, and it was the tool, not the shots:

| Fault, as the agents found it | Where |
|---|---|
| **A smooth gradient has no edge to trace**: skies came out as one flat colour or as bands, an aurora as jagged blobs, a lamp's glow and a beam as lumps | 001–003, 020, 022, 025, 050, 052, 053, 056, 057, 059, 061, 065, 079, 081–086, 089, 099, 105, 106 |
| **Thin lines were lost**: mouths, lashes, blush ticks, small faces, hair spikes, wires, stars. A face with no mouth | 016, 026, 028, 032, 034, 039, 044, 045, 071, 072, 080, 090, 095, 096, 098 and every small figure |
| Everything a little softer than the still, and the grain in blotches | every shot |
| platecheck sorted its frames by name (102 s before 97 s); the frame on a cut was the old shot's; the kit's blink ran to a third of a second | tools |

Several agents worked round the first two inside their shot files with data read off the still by
a script: downsampled skies as base64, colour grids, maps of the difference to the still, pixel
patches, lines put back. That is the still's own pixels in a committed file, and a patch on a
tool fault: none of it was kept (second pass, below).

### The tool, fixed and measured

- **Smooth fields.** Every traced shape is measured again on the still, against its flat colour
  and against the still's smooth field (the picture blurred with its edges left out); where the
  field is much the closer, the shape is painted from the field: a grid of colours every 10 px
  over one stretch that no edge crosses, up to eight a layer, kept in the plate and laid as a
  pattern. Flat render against the still, mean abs diff, before → after: 105 6.7 → 3.2, 106
  11.4 → 2.3, 099 10.1 → 2.1, 057 (the aurora) 7.5 → 2.8, 083 12.8 → 2.5, 084 4.3 → 2.4, 079
  3.3 → 2.3. A first attempt, one linear gradient per large shape, moved 079 from 7.45 to 7.43:
  it was replaced, not kept.
- **Thin lines.** The pre-filter was two strong bilateral passes (colour sigma 28 and 22): a
  stroke one pixel wide, forty levels from the skin, is grain to it. It is two gentle ones now
  (sigma 11), and figures are traced at twice their size (`--detail`'s fourth number). On her
  face in 080 the smile, the lashes and the blush come back; edge sharpness in that crop (97th
  percentile of the gradient) is 36 against the still's 46, from 34.
- **The finish.** The references' grain was measured band by band on their calm blocks
  (`tools/platenoise.py`): luma std 0.9 of 255 under sigma 0.7, falling to 0.35 by sigma 5; the
  film's was the opposite (0.35 fine, 1.1 coarse), which read as blotches. Now 0.94 / 0.56 / 0.36
  against the stills' 0.91 / 0.59 / 0.44, chroma 1.1 against 1.0–1.1; the finish's own blur is
  nearly off.
- A blur laid only where the still is soft (to smooth the posterised edges of out-of-focus
  backgrounds) was tried on three plates and made each a little worse (3.06 → 3.15, 2.19 → 2.21,
  2.72 → 2.77): not built.

### Second pass: the same agents, with the fixed tool

Each agent re-traced its plates, took its workarounds out (no base64 and no script-read data is
left in any shot file), fixed what its first report listed, and checked every shot again. First
frame against the still, mean abs diff, first pass → second (a shot that opens on another framing
than its still, or before something arrives, reads high by design and is marked ·):

| Batch | Shots (diff before → after) |
|---|---|
| A | 001 5.2 → 4.5 · 002 6.4 → 5.5 · 003 6.6 → 5.7 · 004 7.7 → 7.0 · 005 8.5 → 8.3 · 006 7.1 → 6.2 · 007 6.3 → 5.5 · 008 6.1 → 4.7 · 009 6.7 → 6.1 · 010 6.5 → 5.3 · 011 6.0 → 4.8 · 012 7.5 → 6.7 |
| B | 013 7.2 → 6.6 · 014 6.4 → 4.7 · 015 5.5 → 4.6 · 016 5.4 → 4.2 · 017 7.3 → 5.1 · 018 5.7 → 5.1 · 019 6.9 → 4.1 · 020 6.2 → 3.4 · 021 4.6 → 3.7 · 022 4.7 → 4.9 (the first frame has no star now: the first pass faked one) |
| C | 023 5.9 → 4.1 · 024 9.6 → 8.3 · · 025 9.5 → 3.9 · 026 5.7 → 3.4 · 027 9.1 → 5.3 · 028 7.7 → 5.9 · 029 7.8 → 5.8 · 030 5.8 → 3.7 · 033 6.1 → 5.0 · 034 5.8 → 4.6 |
| D | 035 7.8 → 6.3 · 036 7.7 → 6.2 · 037 9.4 → 6.9 · 038 7.7 → 6.1 · 039 9.5 → 8.5 · · 040 6.7 → 4.8 · 041 5.1 → 3.6 · 042 6.6 → 3.4 · 043 6.6 → 4.5 · 044 5.2 → 3.8 · 045 6.2 → 3.4 · 046 6.5 → 3.9 · 047 10.4 → 5.1 |
| E | 048 9.3 → 4.5 · 049 10.1 → 4.6 · 050 9.6 → 3.6 · 051 4.0 → 2.6 · 052 11.0 → 3.4 · 053 19.5 → 13.0 · · 054 8.8 → 5.7 · 055 6.6 → 3.0 · 056 6.1 → 3.4 · 057 10.2 → 4.1 · 058 4.8 → 3.4 · 059 5.3 → 3.8 |
| F | 060 5.1 → 3.9 · 061 5.6 → 3.8 · 062–066 12–20 · (the run opens pushed in) · 067 5.0 → 3.4 · 068 6.2 → 3.9 · 069 10.8 → 9.4 · · 070 7.1 → 5.6 · 071 14.5 · · 072 6.9 → 5.5 |
| G | 073 7.9 → 5.5 · 074 27.7 → 27.4 · (the strip starts above the slot) · 075 6.0 → 4.8 · 076 7.5 → 5.6 · 077 5.8 → 4.4 · 078 7.3 → 4.3 · 079 7.5 → 6.7 · 080 6.9 → 4.2 · 081 12.0 → 12.5 · (opens before the beam lands; 6.6 on its last frame) · 082 8.6 → 4.5 · 083 8.9 → 4.8 · 084 6.5 → 5.3 · 085 13.2 → 8.1 |
| H | 086 6.1 → 5.5 · 087 5.8 → 5.1 · 088 5.1 → 4.5 · 089 11.4 → 11.1 · (opens pushed in) · 090 6.0 → 6.0 · 091 5.1 → 5.3 · 092 4.2 → 4.5 · 093 5.4 → 5.7 · 094 4.7 → 6.6 · 095 5.9 → 6.3 · 096 5.8 → 5.4 · 097 4.4 → 4.4 · 098 8.2 → 4.0 |
| I | 099 5.3 → 4.3 · 100 7.4 → 6.7 · 101 5.9 → 5.1 · 102 19.2 → 11.9 · (the train has already moved) · 103 7.8 → 6.4 · 104 6.8 → 5.3 · 105 4.9 → 3.9 · 106 4.9 → 4.2 |

What came back with the trace itself: the smile in 016, the wires and aerials of 025, Riku's
spikes in 026 and 034, the eyes in the sky of 045 (now a layer that fades in), the aurora of 057
and 061 from the plate, the lamp of 068 with its rays, the mouths and blush of 070–072.

**Five shots of batch H read worse than in the first pass (091–095).** Their first-pass frames
carried a map of the difference to the still, laid back over the plate: the still's own pixels,
which is why they scored well and why they were taken out. Flat, with no camera, the plates
themselves are close (091 2.2, 094 2.8, 095 2.5): what the number carries is the shot's own move
(094 rolls from its first frame) and, in 094, the texture of an aerial town that a trace at its
own size smooths (roof tiles, kerbs; traced at twice the size the plate is 3.6 MB). 094 is the
one shot that is visibly flatter than its still.

### The kit's own faults, found by the second pass

Three agents reported faults that were not their shots'. Each was measured on plates drawn flat at
zoom 1 with the finish (signed luma difference to the still on the outer 2 px of each side; mean
abs diff of the frame):

| Fault | Cause | Before → after |
|---|---|---|
| A dark rim 2–5 px wide on the frame's left and top edges | a smooth field is laid as a pattern, and a pattern ends in nothing: the smoothed grid faded into it over its last half cell. The grid takes one more cell all round, a copy of its outer one | 099 left −40.5 → 0.0, top −37.8 → −0.3 · 106 left −42.3 → −0.5 |
| A dark line 1–3 px wide on other edges | it is in the stills (091's top row reads 97 against 160 just inside), and the trace widens it. A plate's shot is drawn 4 px larger about the frame's middle (0.55 %): a still's outer 4 px never show | 091 top −26.3 → +1.0 · 098 right −9.9 → −4.3 (the 6 px further in read −3.8: no rim) |
| Darks lifted: 098's space read (27, 24, 31) for the still's (16, 22, 21) | the plates' finish still mapped the film's ink colour to black, so anything darker than ink was clipped to it. The grade is an identity now | 098 flat 6.16 → 1.72, darks (16, 22, 21) |
| Thin lines heavier than the still's | every shape was also stroked with a hairline of its own colour (0.8 px, against seams). A stacked trace has no seams; the hairline is gone, and the line of pixels it had been covering at a layer's bottom edge is closed another way | 094 3.18 → 2.76 · 016 2.39 → 2.21 · 057 2.17 → 2.01 · 080 2.04 → 1.86 · of the pixels the hairline changed by more than 25 levels, three in four were further from the still with it |
| 095: eyes without an outline, no mouths | faces 70 px wide traced at the figures' setting. The two faces are layers of their own, traced at four times their size (crop looked at beside the still: lashes, mouths, jaw and ears are back); the plate is 2.3 MB | — |

One agent put the darker frames of 091, 092 and 094 down to the hairline. Measured, the frames
are 0.5–1.1 levels darker than the stills with it or without: it was not the cause, and what
those shots lost was the map they had been carrying.

The blink that never showed its shut drawing (a fraction a hair under a third) was fixed in the
kit during the pass; 028 and 030 pick the drawing by its number in their own files.

### The user's verdict: the film lost its life

The first-pass film (the whole 5:04 on plates, with the song) was sent while the second pass
ran. The user's answer (translated):

> Copying the landscape has made everything lose its life. That is not what I wanted, I am sorry.
> The references were to know how it had to look, not to copy it as it is.

What it says, and what went wrong:

- **A reference is the standard a shot is held to, never the shot.** Traced whole, each still is a
  painting under a camera: no parallax and no perspective when the camera travels, nothing living
  in the set (the trains, the lamps, the water and the passers-by are painted still), and a walk
  or a run is a held pose that slides. 113 shots within 3–6 levels of their stills, and a film
  with no life in it: the number measured a frame, and the user watches a film.
- **Tracing the sets was the lead's reading, not the user's request.** The user sent the stills
  and asked for the work to be shared among Opus agents. What the stills were for was already in
  this file, from round 25: «the landscapes, although they have some flaws… are not all bad. What
  is worst are the characters, that is why the references». The sets drawn in code were alive
  and passable; the characters were what the stills were made for.
- **The method was shown as stills.** A sheet of first frames went to the user (they looked
  right: they were the stills), then the whole film. One shot made the new way, moving, beside
  the same shot the old way, would have shown it in an hour; nine agents twice over cost a round.

What is done with the round:

- `scene.js` is as round 35 left it, and the whole animated film is `dev/clean/scene.js`, as
  before. The plates film is `dev/plates/scene.js`: a test of the tool, not the film.
- The second-pass film was rendered to its end (7303 frames at 960 px) and was neither scanned
  nor sent; the per-shot numbers above are the agents' and the lead's checks on stills.
- The plates' data (117 MB of generated shapes) is out of the repository; the recipes
  (`plates/*.args`), the tool and the runtime stay, and `tools/plate.py @plates/NNN.args`
  rebuilds a plate from the user's stills (`private/refs/full/`).
- **What carries over.** The tool takes a still's *figures* cleanly (traced at two to four times
  their size, faces with their lashes and mouths, a lid that closes inside the eye's opening).
  That is the part round 35's verdict asked for («the only thing that came out well were the
  faces you copied»), and now there is a still for every shot. Round 37: the characters from the
  stills, played in the sets that are drawn and animated in code; the stills are the sets'
  standard for colour, light and detail, not their source.


## Round 37 · one place first: the stills' Riku in the set the film draws, and the set toned to its stills

(Round 38 took out what this round added to the finish and its tools: the tone, `tools/grade.py`,
`dev/untoned/` and `dev/stills/`. What follows is the round as it was.)

The round starts from the verdict («the references were to know how it had to look, not to copy
it as it is») and from the rule round 36 left: a new way of making the film is shown moving, on
one place, before it is run over the rest. Nothing else was touched.

### The animated film beside its 107 references

Every reference beside the animated film's frame at the same moment (`dev/clean/scene.js`, 113
pairs, looked at whole). What differs, by kind:

| What | Where | |
|---|---|---|
| The characters | every shot with a rig figure: walks and runs (013–021, 039, 040, 062–066, 091–098), seated and standing (036, 048, 049, 056, 067–069, 071, 072, 075, 080, 090), figures gone pale under a light (054, 073, 077, 082, 083, 086, 089), heads traced frontal where the still is three-quarter (016, 055) | the largest gap; the traced close-ups (030–034, 070) already match |
| The palette | the nights are an electric blue where the stills are a grey violet with warm lamps (023, 025, 026, 042–053, 062, 066); day and dusk are paler than the stills (063–065, 091–097, 100–103) | measurable, shot by shot |
| The sets' detail | the same structures, drawn with less in them | the layouts match from 022 on (the stills were made from the film's frames) |
| Staging | 013–020 are composed differently in the stills; 022's still is the town from above | per shot |

### The method, on the machine under the viaduct (bars 81–89, 2:13–2:27)

- **The figure is the still's, the set is the film's.** `tools/plate.py --figures` writes the
  still's figure alone (`cast/stills/048.js`, `049.js`, under half a megabyte each); `Plate.cel`
  places it in the set the segment draws and moves, at the still's own place where the layouts
  agree. Its paints go backwards through the finish (and the place's tone), so they land on the
  still's: seven patches measured on 049, five within 2 levels (the two others, 5 and 9, sit on
  an edge of the cheek's shade and move with his breath).
- **A cut for another set.** The plate's cut is grown 2 px so the outline stays with the figure;
  on another set that rim is a pale line, and the model had taken pieces of the still's own set
  with him: the poster behind his hair, the tray's lit shelf beside his knee, the machine seen
  under his arm. `--figures-cut` (1 px inside the model's edge) and `--figures-sub` (a polygon,
  optionally «only what is unlike the hair's paint» or «only what is like the set's paint»)
  take them out. They only showed on `dev/stills/scene.js`: each figure on a flat ground no
  figure has a paint of. In the shot they hid against a similar set.
- **One drawing, alive as a held cel is.** The layer is drawn in two parts: the legs and what
  rests on them still (in 048 the bare forearm on his knee, its hand and the player: a hand is
  never bent), the body above the belt hinged on the belt's line. It heaves on every beat (2 %
  of its height, a runner's breath, settling through the shot), leans back as he tips the can,
  and his lids come down (a blink at rest; shut while he drinks). The difference of two frames
  shows the head and shoulders moving and the legs still.
- **The lid covers the whole eye.** Drawn inside the opening it left the upper lash's line round
  a blank patch of skin. The polygon now runs from the top of the upper lash to the lower lid.
- **The place's tone.** `tools/grade.py` fits the 3 × 4 matrix that takes the film's frames, as
  painted, to their stills (blurred, figures masked out, the worst-fitting quarter dropped), one
  fit over the five shots of the place; `CelFilm.post`'s `tone` applies it before the look's
  grade. Mean difference of the set with its still, in levels, as painted → toned: 046 15.1 →
  11.8, 047 17.1 → 10.9, 048 22.1 → 13.7, 049 17.4 → 9.4, 050 11.6 → 5.8. One tone for the
  place, or the set changes colour at every cut. `dev/untoned/scene.js` renders the film as
  painted: a tone is measured there, never on a frame that already has one.
- **Two shots, not one.** The two stills are the same framing with two poses (rest, drink). The
  rest is framed a little wider (the still's figure at 0.85, the view `rest`: the ground he
  sits on, the lit shelves above him) and the drink is under2 as it was, so the change of pose
  falls on a cut in. This is the lead's staging, not the still's: flagged to the user.
- A contact shadow under his seat, hand and shoe: without it he floated over the set.

Checked: the cel check of both figures at full size, the hinge's edges at the largest heave and
lean, the lids in four states, the figure's paints by number, 80 frames of the two shots on a
sheet, and two frames of shots without a tone against round 35's (identical: the finish's change
touches only what asks for a tone). Sent to the user: the reference, round 35 and now, side by
side with the song (`out/show/i-ran-r37-machine-compare.mp4`), and the sequence alone.

### What is still wrong or not done

- The set is the film's: no river on the left of 048 (the film's place has the town and the
  path there), the machine's shelves are not the still's warm strips, the wall is less warm.
  The tone moves the whole palette; it cannot repaint a surface.
- One drawing per pose: the can does not tilt, and there is no drawing between resting and
  drinking (the cut carries it). A walk or a run cannot be made this way from one still: a
  cycle needs its six to eight drawings.
- The shots beside these two (046 he runs in and drops, 051 the tilt) still have the rig's
  figure, toned with the place. 046's still has him standing at the machine with a bag.
- The shut lid is flat skin with the lash's arc: at four times its size a faint ring shows
  where the lid's paint meets the socket's.
- The whole film was not rendered or scanned this round; `render/i-ran.mp4` is round 35's.

### Lessons

- **Show a method on one place, as a clip beside the reference and the last version.** Three
  panels in sync answer in fifteen seconds what a sheet of stills cannot: whether it is alive.
- **A figure cut out of a still is checked on a flat ground of a colour it has none of.** What
  it carries of the still's set hides in the shot whenever the film's set resembles the still's.
- **A palette is a measurement too.** «The nights are too blue» was twelve numbers away from the
  stills; the fit says how far it goes (and where it stops: a surface painted differently).

## Round 38 · the same place again: «every frame counts»

The user on round 37's clip: «As I already said, the characters' animations are terrible. I
don't know what has happened, but now I notice even the background is worse. I need you to
make an effort; otherwise I would rather you did nothing more. Every frame counts.»

Nothing was shown until every frame of the sequence had been looked at. Still one place: the
machine under the viaduct (bars 81–89, 133.46–146.67 s, six shots, stills 046–051).

### What was wrong in round 37, found on its frames

- **The background was greyer than the film it came from.** The tone laid over the frame was a
  least-squares 3 × 4 matrix fitted to the stills: it lowered the mean difference by pulling
  every colour toward grey (on one shot the spread of lightness fell from 47 to 34 and the top
  lights from 92 to 77). Beside round 35's frame at full size it is flatter at a glance; it had
  only been put beside the reference.
- **The figure did not move.** The breath was 2.6 px on a figure 300 px tall: forty drawings in
  a row were the same drawing; the medium shot moved 1–2 px. It pulsed on every beat (145 a
  minute: a shiver). The body was hinged at the belt, so the forearm resting on the knee had
  to be cut out and held, and nothing else could act.
- **The shots round the two stills still had the rig's figure**: a run in, a drop to the ground
  in one drawing, trousers that changed colour between drawings.

### What was done

- **No tone.** `styles/cel-anime/film.js` is round 35's again, byte for byte; `tools/grade.py`,
  `dev/untoned/` and `dev/stills/` are gone. What is measurably another colour on the stills is
  repainted in the set: the machine's lit panels and the light it throws (`VENDL #e7d1b3`,
  `VENDC #cdb294`, read off the stills; they were a green white). The rest of the night is the
  painting the user had seen in round 35. The two medium shots are framed as their stills frame
  them (views `rest`, `sip`).
- **The figure moves by its own traced points** (`Plate.rig`, the layer option `pose`,
  `Plate.lids` in `cast/plate.js`): named weight fields painted over the figure, and steps that
  turn, move or scale every point by its weight. No part is cut out. All three figures of the
  sequence are the stills' (`cast/stills/046.js` is new, traced at four times its size); the
  rig's figure is not in the sequence.
- **One action per shot** (`segments/link.js`). 046: he leans on the machine getting his
  breath back, his shoulders heaving 8.5 px with the arm and the bag riding on them, his head
  dropping as the air goes out; the camera creeps in 4 %. 047: the can falls. 048: his eyes are
  shut and his head lies to one side; he breathes out, breathes in deep, his head comes up and
  his eyes open on the third beat of bar 84. 049: he tips the can, his eyes close, he swallows
  twice with his shoulders, comes down, his eyes open. Breaths are 1.05–1.6 s, each its own.
- **Every pose the shots use is on `dev/rigcheck/scene.js`** (fourteen, on a flat ground no
  figure has a paint of) and was looked at whole and enlarged before each render.

### An independent critic, and a second look

An Opus agent was given the rendered frames and the references, not the method, and asked what
was wrong. Fourteen faults, each with a crop. Every one was checked on frames or by number
before anything was changed:

| Fault | Checked | Done |
|---|---|---|
| The can is already lying in the tray at the cut, then 1.4 s of nothing | frame differences: no change after 0.6 s | the tray is empty for three frames, the can comes down on ones (two frames in the air in sight), hits half a beat after the cut, hops, rocks; the shot is three beats, and the next one starts a beat earlier |
| The tray's can reads as a cushion and is not the can he drinks from | beside still 047 and the can of 049, enlarged | redrawn: lid with rim, recess and tab, rings as half-ellipses, a blue foot with a white ring, a trace line. Body, foot and ring are within about 20 levels of 049's can in the finished frames |
| 049: the torso is frozen, dead holds at both ends, weak swallows | frame differences per region | the chest rises with the tip and jogs with each swallow; the move starts two frames after the cut and ends on the last |
| Shut eyes: a visible patch, bare arcs | the patch measured against the skin beside it: 4–9 levels lighter (one eye), far more on the other | the patch takes the figure's own paint at a point beside the eye (0 levels on all four eyes); the lash line is fullest at the outer corner, with two lashes |
| 046 reads as a still; the hand lags the bag | pose check | 8.5 px, and the arm's region is wider than the hand by the field's blur |
| 046 is not on the ground | a measuring grid over the shoes: the shadows were 3–6 px under the soles | contact shadows on the sole lines (882.5 and 873.5 in the still's pixels) |
| 046's drawing is coarser than the still's | beside the still at 4× | re-traced from a 4× crop: 5975 shapes for 1650 |
| 048's head sinks as a slide | pose check | a tilt to one side instead |
| 048: the hand floats over its shadow, the shoe has none | grid over the still | shadows at the knuckles and along the sole |
| A black blot on 048's knuckles; black flecks on the machine | the still at 10× | the still's own drawing (the gap inside a loose fist; scratches on the paint): left |
| A grey slab moves with the bag | flat-ground check: nothing under the bag | the set's tray flap behind it: not the figure's |
| Hair top and forearm do not move / stretch (optical flow) | by construction and on the pose check: the hair's top moves 12 px | the measurement was wrong: flow reads nothing on flat paint |
| Continuity: headphones only in 048, a cassette player then a can in the same hand, the paper bag only in 046 | the stills | the stills' own; reported to the user |
| 050 is a static plate with a scratch-like wire; 051's cloud has a streak, and a faint wire | frames | not touched this round (below) |

Looking at every drawing again after those fixes found five more:

- **The trace tool undid its own cuts.** `tools/plate.py` filled «small holes» after applying
  `--figures-sub`, so the gap between his chin, the can and his collar (some 200 px of the
  still's blue panel, which then moved with his head) was cut and filled back, twice, without a
  word. Pinholes are now filled before the cuts and only crumbs under 24 px after. The first
  honoured cut showed that its box had also bitten the can (the can's blue is the panel's): the
  polygon now runs along the can's lower line.
- The shadows under 046's shoes (above) were mine: placed by eye in the first fix, 3–6 px low
  in all 80 frames. Found on the sheet, fixed on a grid.
- A fifth ground shadow in 048 with no contact behind it: removed.
- The cut to 048 fell on a chest still filling: the breaths were retimed so the shot opens on
  the air going out.
- The can's fall arrived one frame early (`Math.round` on the frame count): `Math.ceil`.

### Checked on the final render (317 frames at 960, and the same at 1440)

- Cuts at frames 80, 110, 159, 198, 237: on the bar lines, and on bar 83's fourth beat.
- Frame differences, every frame: 046 changes on every frame (the creep) with the figure on
  twos; 047 is empty for three frames, the can is in the air on 83 and 84 (ones) and hits on 85,
  then rocks on twos to the cut; 048 has one pause of four frames at the bottom of the breath; 049 starts moving two
  frames after the cut and is still moving on its last frame; the tilt is on ones.
- Every figure drawing on sheets, enlarged: 40 of 046, 25 of 048, 20 of 049. The fall frame by
  frame. 050 and 051 whole.
- The shut-eye patch against the skin beside it, in levels: 0 on all four eyes.
- On the pose check, 046 and 048 are pixel-identical before and after the tool's fix (their
  cuts opened no hole); 049 differs only in the gap under the can.

Sent to the user: `out/show/i-ran-r38-machine-compare.mp4` (the reference stills, round 37 as
sent and now, in sync with the song) and `out/show/i-ran-r38-machine.mp4` (the sequence alone,
1440 × 1080).

### What is still wrong or not done

- **These are held drawings that move, not animation drawn pose by pose.** Each shot has one
  drawing of him. Nothing joins standing (046) to sitting (048): the cuts carry it. A walk, a
  run, a turn or sitting down need their own drawings.
- 048 after his eyes open: sixteen frames of the still's own drawing with a slow breath out.
- The set is more saturated and bluer than the stills (046's ground `#454778` for the still's
  `#424257`, its sky `#181566` for `#1d2347`; 048's wall `#836e6e` for `#937867`). Left on
  purpose: the grey version is the one the user found worse. Only the machine's light was
  repainted.
- 050 is the path's painting with small life in it (the lamps, lights on the water, a red
  blink) and a thin pale line across the river that reads as a scratch. 051 has a faint
  straight wire at the lower left, and the thin cloud beside the round one reads as its tail.
- The stills' own continuity: headphones on his ears only in 048; in 048 his hand on the knee
  holds a cassette player and in 049 the same hand holds the can; the paper bag is only in 046.
- The whole film was not rendered or reviewed this round: `render/i-ran.mp4`, its strip and
  `review/` are round 35's. No other shot has been touched.

### Lessons

- **The author's look is not the last one.** Every frame had been looked at and the list of
  fourteen came from someone who had not made it; then a second look found five more, one of
  them in a fix made an hour earlier. The order that worked: measure, fix, look at every
  drawing, an unanchored critic on the render, verify each of its findings, fix, look again.
- **A critic's finding is a claim.** Two of fourteen were the still's own drawing and two were
  its instrument failing. Each was checked on a crop or by number before the code changed.
- **Contact is placed on a grid, not by eye**: a shadow 3 px under a sole lifts the figure off
  the ground in every frame of the shot.
- **A tool that cannot do what it was asked must say so.** The silent refill cost two attempts
  at the same cut and left a piece of another picture on the figure through two renders.
- **Better than the last version is not the bar.** Round 37 was compared with its reference
  and looked closer; beside the round before it, it was greyer. A new look goes beside both.

