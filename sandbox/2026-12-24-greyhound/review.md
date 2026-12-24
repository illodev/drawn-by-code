# Reviews · greyhound

Each round: what was seen (automatic and by eye), what was changed and what lesson comes out.
Lessons that apply to other videos go up to the matching skill (see review/SKILL.md).

## Round 1 · one finished frame per paint (waiting for the user's verdict)

The user chose the script and the look from three of each: «The greyhound, three styles». What
they were promised first is one finished frame of each part, and nothing animated before they
say yes. The frames: `review/looks.jpg`. Each is a 4 s scene of its own whose lights and air
already move (the dog's drawing holds):

```bash
node engine/render.mjs sandbox/2026-12-24-greyhound/dev/gouache/scene.js --at 1 --size 1920
node engine/render.mjs sandbox/2026-12-24-greyhound/dev/deco/scene.js --at 1 --size 1920
node engine/render.mjs sandbox/2026-12-24-greyhound/dev/cel/scene.js --at 1 --size 1920
```

**How it was made.** The lead drew the dog (`galga.js`, seven drawings with their volume; the
gallop traced on Muybridge's plate 75) and wrote one direction (`dev/BRIEF.md`) and one task
per frame. Three agents painted at the same time, each with its own paint file. The lead then
cropped every element and sent back what was not right.

**Found by the lead in the crops, and changed:**
- The lying greyhound had a neck almost as long as her body: a contour measured on nothing.
  Shortened, with a bigger head.
- The sleeping puppy's ear read as a cap and its closed eye as a smile: a longer hanging flap,
  and a lid that slopes with the muzzle.
- The three rivals in the race were one drawing stamped three times. Each now runs another
  phase of the gallop (plates' phases 1, 2 and 3), which also uncovered the 3's figure.
- A red reflection on the chrome hare's haunch looked like a wound. Removed.
- The mother held the puppy by the ear. The grip moved to the scruff, at the front of the jaws.
- In the fire frame: smoke in the searchlight painted as grey boulders, dust as airbrushed
  puffs beside drawn flames, stair-stepped edges on the coat's patches, a human eye with
  white corners and an eyebrow on the mother, an empty flank. Sent back and repainted.
- Her ribs, first pen ticks and then a shadow with hooks, looked like dripping paint, and in the
  shared drawing they leaned the wrong way: a dog's ribs run down and back from the spine. Now
  four separate blades of shade, each its own length.

**Not checked:** none of the three has been watched as video, only as stills.

**Known weak points:** the kicked sand and the cast shadow in the race are modest; the bars of
the gate in the kennel are more ruled than the rest; in the escape the smoke does not roll yet.

## Round 2 · the draft of the whole film (4:20, 96 shots), waiting for the user's verdict

On round 1 the user said: «Go ahead with all three». What they get now is the whole song with
every shot in its place, to judge the rhythm and the story before anything is animated for good.
The song is laid on the copy they receive; `render/greyhound.mp4` is the same film, small and
silent.

```bash
node sandbox/2026-12-24-greyhound/tools/film.mjs --size 1280 --jobs 3 --out out/draft.mp4   # needs private/song.mp3
```

**How it was made.** The lead settled first what nobody may decide alone: the clock (`song.js`,
measured on the song), the script with every shot's second (`shots.js`), the animals and people
on call (`cast.js`, `cast/`), one shelf of painted plates and drawings (`store.js`) and one page
of rules (`dev/DRAFT.md`). Eight agents then drew eight sections (`film/a1.js` … `film/c3.js`)
and five more drew the cast. `tools/film.mjs` paints the film in parts and keeps each one until
the code that paints it changes.

**Checked.** The frame count (6 241); one still of every shot against the same frame of the film;
the whole film at one frame a second; `tools/pops.py`, which lists the frames where something
changes at once inside a shot. Then three viewers who had not read the script: one told the story
back, two looked for faults in the picture.

**What the viewers saw, and was changed:**
- The story was understood without the script. Three things in it were not: the lead never
  broke in sight (she was simply free in the next shot), the telephone read as a hip flask, so
  the drones came from nowhere, and after 3:11 nobody knew where the puppy was. The lead now
  breaks on screen and its torn end is what the owner is left holding; the telephone shows the
  track; the puppy is in every shot, in one place that follows from the last.
- After the last drone the film cut at once to the ashes: there is now a moment of quiet, the
  pack standing, the wrecks smoking, the puppy between her legs.
- The key image (the ring of fire) was a still map: it now starts close over the running dogs
  and rises until the ring comes in.
- «Rich» was told too often: the burning riches went from four bars to three.
- Drawings that flipped in one frame (people turning like cards, heads mirrored on still
  necks, dogs that appeared whole in the middle of the floor): drawings between, or an entrance.
- The longest leap of the film hung in the sky: it is now an arc over the fence, and the puppy
  goes under the rail.
- The other dogs were not the same dogs from every side (3 was plain from the front and brindle
  in profile): fixed in the cast.

- The second kiss («kiss my daughter») was a flat tongue over a hidden face: drawn again, the
  puppy's face in sight, its eyes closing.
- The broken hare was cut by a straight edge and unreadable bent double: it now breaks at the
  middle of its back and keeps its head and its long ears.
- One shot (C35) was broken by its author's last edit, after its stills had been taken: every
  shot was painted again before the film was put together.

**Not checked:** nobody has heard it; the cuts were placed on measured beats, bars and words.

**Known weak points, for the final:** the hands (a sheet of all of them goes to the user before the
final); B32 (her eyes: a suit fills the frame, with no face) may feel odd; the pack often runs in
the same four drawings; the puppy at the bars (A11) needs acting; the darkest shots are B27 and
C26; several shots cost over 150 ms a frame; in C03 the flames behind the hare are not the same drawing
when the shot is painted alone and inside the film (a sprite chosen by who asks first).

`render/greyhound.mp4`: 960 wide, silent, the timecode of the draft burnt in. Contact sheet:
`review/sheet.jpg` (a frame every 3.25 s).
