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
