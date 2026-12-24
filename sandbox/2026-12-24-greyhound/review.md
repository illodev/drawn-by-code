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
