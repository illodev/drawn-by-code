# The shots, made again (second wave)

Read `ROUND3.md` first (the five laws, `World`, how to work), then this, then the header of every `rig/*.js` and `paint/blaze.js`
you will use: the base is finished, and its headers and `dev/cast-*.js` pages are its manual. Your section's shots in `shots.js`
are the script. The bar: B01, B34, C12 (approved by the user) and the pages of the base. The draft in your file shows what
the shot tells; its drawings are thrown away.

## What a shot must have
1. **A lens with a reason**, in metres: where the eye is, its millimetres, what it does during the shot (a slow push, a run beside her,
   nothing). Eye height is a dog's (0.4–0.9 m) unless the script says otherwise. `Kennels.lens`, `Stadium.lens` … give a proven start: change it if the picture asks.
2. **An action that begins before the shot and ends after it.** The first frame is already moving, the last one has not stopped.
   Write the exposure sheet at the head of the shot: second by second, what the body does, what follows late, what the eye reads.
3. **The song.** Hits of the shot on their beat (`Song.at`, `Song.B(n, beat)`, `Song.C(n, beat)`): a paw, a door, a flash on the frame of the beat, not near it.
4. **Three depths at least**: something near the lens (out of focus or dark, cut by the frame), the subject, the place behind with its own small life
   (a moth, a drip, a flag, dust in the light, somebody's hem). Nothing in the frame is quite still, and nothing distracts from the subject.
5. **A silhouette**: her against a value that is not hers. Squint at a 240 px version: who, where, doing what, in one second.
6. **The depth order in writing**, and each crossing checked in a crop: bars / dog, lead / hand, jacket / leg, foot / hem, flame / dog, puppy / jaw.

## Continuity (who wears what, which way)
| | jacket | muzzle | lead | puppy | she goes |
|---|---|---|---|---|---|
| A01–A09 | on its nail | on its hook | – | asleep against her, small, in the cell | – |
| A10 | put on her | shut on her | – | in the straw | – |
| A11–A13 | on, 1 | on | short, beside the trousers | behind the gate (A11), left behind | A11 away from us; A12, A13 to the right |
| A14, A15 | on | on: from A10 it never comes off until she breaks it in B41 | – | – | faces right |
| B, races | on, 1 red; 2 blue on black, 3 white on brindle, 4 green on grey | **on, all four** (as in the approved frame of the race) | – | – | to the right in profile shots; along the track anti-clockwise in all |
| B11, B21–B23, B31, B32, B39, B40 | on | on | on | – | – |
| B30 | on and off, on the beat | – | – | in the straw, looks each time | – |
| B37, B38, B40 | the puppy wears hers, far too big; she wears none from here on | on her | on her | in box 1 | – |
| B41 | none | bursts | snapped, a stub on the collar | box 1 | to the right, over the rail |
| C01– | none, a collar with the stub of the lead | none, a mark of the wire on her muzzle | stub | C02 freed, jacket burnt; carried by the scruff C05–C06, C12, C16–C21; on its own feet C07–C11, C14, C22, C25– | C06 to the left; all the rest to the right, except C34 (the puppy, to the left) |
| C29– | none | – | – | under her, then beside her | she limps on the **right hind** leg (the one towards us when she goes right), weight on the left |
Her patches: orange-fawn on the head and one ear, one on the loin; white body; brown eye. She has soot on her from C03 on (lightly), rain and dust from C17, sand at the end.

## Joins (the last frame of one and the first of the next say the same thing)
- A03 → A04 the light of the window stays where it was. A07's lever is C10's: same wall, same side of the frame.
- A09 = C29: same place of both heads in the frame, same three licks; A03 = C37: the two bodies on the same pixels (`Kennels.lens.A03`).
- A12 = C12: same tunnel, same lens height, same direction. A13 ends in white; A14 begins in black. A15's eye is centred where B01's sun-disc opens.
- B16, B28, B34 are the same boxes as B01. B09's line = B10's = B35's. B17, B36: the same place of the rail, the hare's motor under it.
- B41 → B42: the hare bends in the pose the slow one starts with. B42 → C01: **the same drawing** (the hare on its rail, her above it, the stand behind; one lens, one pose), painted by
  `Deco` and by `Cel`: the burning edge runs over it, and on one side it is airbrush, on the other cel, line for line; the edge itself is a clear cut (scorched paper, a bright rim, no blend).
- C05 → C06 she leaves to the right and comes in from the right running to the left: the corridor is behind the stand, seen from its other end.
- C24 → C25: the light of the comet goes down into the fields. C31 → C32: the dark opens into grey.

## What the user named (each must be gone, and a crop at 1920 must prove it)
`review.md`, «Round 3», the list. If your section has one of them, put a before/after crop in `dev/s-<section>/out/` and name it in the report.

## Drawing it
- Your file: `film/<section>.js`, an IIFE with `Film.add('A03', (g, s, sh, env) => { … })` for each shot (s: the shot's own second; a neighbour's shot for a join: `Film.shot(g, Film.byId('B42'), t, env)`, loaded with `--with b1`). Paint nothing at load.
- A lens that holds still: `World.still` for what never moves (key: the shot's id) and only the moving things a frame. A lens that moves: the whole place each frame; use the place's levels of detail and `fine: 1` only where it does not show.
- Cel and gouache dogs move on ones when the lens moves with them, on twos otherwise (`Math.floor(t * 12) / 12`): never mix the two on one body.
- Motion: `Moves` and `Run`; if a move you need is not there, build it from `Rig.pose` parts in your own file with weight, planted paws and overlap. Check it as a strip of 8–12 frames.
- Speed at a gallop: ≈ 5.6 m a stride, a stride a beat in B (`Stadium.PACE`), the ground goes under her by exactly that.
- Rain of small effects: `Blaze` for whatever burns, smokes, splashes; its wind is everybody's.
- Everything in units of the song's clock and the shot's own `t`; no state.
- Budget at 1920 on a quiet machine: ≤ 6 s a frame; a shot over it says so in the report with its reason.

## Before you say it is finished
For each shot: (1) stills at 1920 of its first, middle and last frame, and of each hit, read whole and in four 480 × 480 crops; (2) a strip of 12 consecutive frames of its main action and one of
each secondary one; (3) the frame before the cut beside the frame after it; (4) the 240 px squint test; (5) the time of a frame. Then list, honestly, what a viewer could still see, fix it, and only
then report: shot by shot, one line on what was wrong and what it is now, frames to look at, what you are not sure of.
