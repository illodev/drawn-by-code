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

## Round 3 · 2026-12-25 · the user's verdict on the draft, and a body in place of a drawing

**What the user said** (translated): «Overall it is quite good, but there are many small problems of
animation and of perspective that I would like to fix. And the ending does not quite convince me. It
lacks feeling. It lacks something that makes you question yourself for a moment. It lacks a little
suffering at the end: I don't know, that the drones kill dogs or something like that, or that the
suffering between the puppy and the mother shows more, something that is not all so idyllic. Always
ending with hope.» «In general, everything that looks like a PNG that moves. I would like to give it
more detail.» «I want the level of every shot to be insane.» «The concept is quite good.» And then:
«Basically, a great deal of animation has to be fixed, and many drawings and perspectives, and I have
left out a lot of things, from the beginning as well as towards the end. Everything has to be reviewed
and fixed, and be full of detail and well made.»

**Shot by shot, as they said it.** A ticked box means redone and checked by us; the user's verdict on the whole is still to come:

- [x] General: hands fixed everywhere; much more detail and texture in every layer; coherent perspective.
- [x] 0:03 (A01) the building on the right looks transparent, as if it had no wall; its walls lack detail and texture through the fog.
- [x] 0:07 (A02) the dogs behind the kennel bars look as if they pass through them.
- [x] 0:13 (A03) the puppy looks swollen, in an odd position.
- [x] The lever (A07): the hand must follow the bar as it is pulled; the fingers must not collapse with the bar, nor stay horizontal all the time.
- [x] 0:48 (A11) the puppy's jump looks like cardboard: more animation.
- [x] 0:52 (A12) when the leg moves, the jacket does not fold well and collapses with it.
- [x] 1:04 (B01) the dogs that come out towards us look like PNGs moving.
- [x] 1:07 (B03) the hare is seen in profile while the dogs come from the front: one view for both.
- [x] 1:10 (B04) the women's shoes look as if the foot had been cut above the heel.
- [x] 1:20 (B08, B09) the dogs seem to run sideways on the track: wrong perspective.
- [x] The yacht (B11): the moving feet look very artificial.
- [x] 1:29 (B13) the dogs going round on the record: better perspective, more animation.
- [x] 1:56 (B28) a PNG. 1:58: the run looks odd and the hare is the wrong way round.
- [x] 2:03 (B30) the jacket on and off looks odd.
- [x] 2:10 (B32) the hand is reversed.
- [x] 2:14 (B34) PNGs. [x] 2:15 (B35) the dog moves a little slowly.
- [x] The hand that knocks the glass over (B36) is very badly made, and the glass falling on the cables feels forced.
- [x] The jacket put on the puppy (B37, B38) does not convince.
- [x] From the second style to the third (C01): the same drawing should be seen changing style, with a clear cut.
- [x] Third style: they like it in general, but everything lacks detail; the fire and the stadium must not look like PNGs.
- [x] 2:51 (C06) the dogs look like PNGs, badly made.
- [x] 3:03 (C12) «literally PNGs moving forward»; [x] 3:00 (C11) the same.
- [x] The ending: see above. Two versions were put to the user; they chose A («Ending A, and go ahead»): C26–C38, drawn in round 4 and waiting for their verdict.

**One cause for most of the list.** Every dog was one drawing seen from one side, which the shot slid,
enlarged or swapped for another. So she now has a body: `rig/` is a skeleton, a skin fitted to the
approved drawings and a camera. For each frame it is posed (the gallop as a cycle of a real stride, paws
planted where the ground is), seen through the shot's lens, and only then painted, with the same three
paints: the normals, the coat and the contours come from the body, the brush does not know. The puppy is
the same skeleton with other proportions, so she can be carried by the scruff and swing late.

**Three shots as proof** (B01, B34, C12), before touching the other ninety-three:
- B01, B34 · the gates are a set in perspective (four boxes with a back wall, a stand on each side, raked
  sand that streams under the lens), the dogs leave by their own trap, throw sand where a paw lands,
  cast their shadow on it, and overtake each other.
- C12 · a brick tunnel drawn unrolled (tiles, bills, doors, leads on hooks, pipes, gutter) and wrapped
  round its section (`Stage.tunnel`), so the lens can run backwards in it; the fire fills it behind the
  pack and lights it; every lamp bursts on a beat as she passes.

**Still off in the three:** in some drawings the puppy hides her mother's muzzle (the grip has to be a
little further to the side); a thin seam shows round a wrist here and there; the claws are too white in
the airbrush; far from the lens the small flames end in a flat foot.

**Next, once the user has judged the three shots and chosen the ending:** the other poses of the body
(walk, sit, crouch, lick, leap, lie down), a body for the hare, the sheet of hands for their approval,
then every shot of the list above and every shot they did not have time to name, set by set.

**The verdict on the three shots** (translated): «Ending A, and go ahead». So the level of B01, B34 and
C12 is the bar for the other ninety-two, and the end of the film is «She arrives, but…»: the drones bring
dogs down, she is hit while she covers the puppy, she falls further and further behind, the puppy goes
back for her; few reach the beach; the film's first image comes back with the parts reversed, and on the
very last of the sound one ear moves. No blood, no wound, no body in close-up.

**How the rest is being made.** The faults the user listed (bars, lever, shoes, hands, the hare in
profile, dogs sideways on the track) have the cause the dogs had: flat drawings seen from one side. So
before any shot there is a common base in real space (`dev/ROUND3.md`): `rig/world.js`, one lens in
metres for sets, objects and dogs, with the same lamps and the same shadows for all of them, painted in
the three paints; the brush touches of the gouache are laid on the surfaces themselves (walls, floor, her
skin), so the paint neither boils nor slides when something moves.

## Round 4 · 2026-12-25 · every shot again, in real space

**The hands** (`review/hands.jpg`, fifteen uses, plus the same hands moving). The verdict (translated):
«Hands approved». They go into the shots as they are on the sheet; what changes is the prop they hold.

**Corrected on the way, seen by us and not named by the user:**
- She raced without the muzzle that the approved frame of the race shows. It now stays on from the cell
  (A10) to the blow that breaks it (B41), which gives that blow its sense.
- The public near the lens read as wooden mannequins and empty coats. People are dark masses of hats and
  collars with a rim of light, or details at the lens (a glove, a hem, a shoe), and nothing between.
- The proof shots B01 and B34 had fallen behind the shots beside them; they move into the same stadium.
- **Ears.** A galgo listens with its ears half raised and folded over; ours stood up like a hare's in the
  shots where she is alert. The pose helper now has a floor (never fully up, never without the fold), and
  the two ears are never alike.
- **Jackets.** One number, one colour, one dog in the whole film: 1 red, her; 2 blue, the black dog; 3
  cream, the brindle; 4 green, the blue dog. Everybody else is bare. (A dog had worn a 5 in one shot, and
  two dogs the same number in another.)
- **How the puppy is carried** is one shared movement (`Moves.limp`): the scruff in the front teeth, the
  body limp and late, the paws folded. Every section had made its own.
- **The soot** on the hand with the phone (C08) was a pattern of blotches; it is now rubbed in along the
  bones and the creases.
- **Shadows.** In the corridor, the boxes and the bridge no dog threw one: the helper was called in every
  shot and drew nothing (see the lesson in the engine skill). Now a long one falls away from the fire, and
  each paw darkens the ground it stands on.
- **A white patch in the dark reads as a lamp.** The black dogs in the boxes of the corridor have no white
  chest, and in the wall of cages (B33) only one dog in seven has.
- **The puppy breathed into the ground.** The trunk swelled about the middle of her mother's body, far above
  her own, so at every breath the belly went down through the sand (C36 to C38) and the straw. Each body now
  swells about the middle of its own trunk; in the last shot the breath can be seen again: the puppy's ribs
  move, the mother's do not.
- **Slits.** A door between its two leaves and the joints of the kerb let the sky through as hairlines when
  the lens ran past (C17). There is a dark board and mortar behind them.
- **A flat slab beside the burning tower (C15, C16).** The lens stood inside the thickness of the bowl's back
  wall, and the end of the bowl was an open edge with nothing on it. The lens is out in the yard now; the bowl
  ends in a stepped wall of blocks with copings and a service door, and its back carries piers, soot and bills
  of the races.
- **A red spike at the puppy's nose (C14, C15).** The fold of skin she carries it by was drawn also when nobody
  was carrying it. It is drawn only with a grip; and lying in the dark the puppy takes its mother's light and
  the colour of her patch, not the pink of the race. A paper cup on its side read as an eye: gone from there.
- **The puppy's ears on the wall (B30).** Two small ears floated over the straw at the height of the mother's
  head whenever both held theirs the same way: the shape of the ears is worked out once per pose and kept on
  the body, and the puppy's body is a copy of the mother's that had taken her store with it. Every body keeps
  its own now.
- **The jacket on and off (B30).** One arm came down from the ceiling, over a metre and a half of it, and bent
  like rubber to reach under her. Whoever dresses her now goes down before her: both arms come in from the
  right, one to the breast and one, low, to the strap. She stands on four legs that can be seen, not two.
- **The herd at the corner (C20).** From the air the dogs crossed over each other where the street turns: each
  row took its place from the angle of one point of the way. The way is now rounded over nine metres either
  side and the rows follow its curve.
- **Ears like horns from in front (C21).** With the head down, ears laid back along the skull point at the sky
  when they are seen head on. In that shot they lie along the neck, which falls away behind the head.
- **She is the only white one (C20, C25).** Seen from the air, one dog in five of the herd had her own coat,
  patches and all, and she was lost among copies of herself. The herd is black, blue, fawn, brindle, red and
  grey now; the one white dog with a white puppy behind her is found at once.
- **The puppy floated in front of the cages (C02), and everyone's paws a little.** The shadow of what moves
  began 15 cm from what throws it: the margin that keeps a surface from shadowing itself grew with the distance
  to the lamp, and a sun is put 60 m away. The set does not throw that shadow, so it needs no margin: it starts
  at the sole now (`World.shadow`, and the lamp of the races). Every shot was painted with both and compared.
- **In the cell she heard with a deer's ears.** A03, A04 and A05 had their own ear curves, straight up when the
  siren comes; the rule for everybody else (half up, tip folded back) was only in the shared moves. Same rule now. A10
  (the hand comes for the jacket) and A14 (shut in the box) had theirs as well: half laid back, and flat as she sinks.
- **On the beach her collar stood off her neck and was out of focus.** Where the neck bends hard the cut that
  measures it also met the skull, and the leather came out as a saucer: now it is never wider than about the neck held
  straight (`Props.collar`). And it was painted at the picture's size and blurred to hide the edge her skin cuts in it:
  painted at twice the size, it keeps its stitches, its holes and its buckle (C01 – C16, C32 – C38).
- **The owner's hand with the telephone wore camouflage.** Its soot was two flat washes laid by a noise, green-grey
  under the cold glass. Soot is where a hand picks it up: the ends of the fingers dipped in it, the furrows, a few
  smears along the way it was wiped, in the violet the rest of the style shades with (`Hand`, cel, C08).
- **One white dog.** Seen from above (C20) one dog in ten of the river was white like her. None is now, and
  she runs at its head, so that she can be found.
- **A red triangle under her paws (C05).** A bent sheet of iron on the sand, smeared by the speed, stopped
  being a thing and became a shape. It is not on her way any more. Nor in C13, where two of them, pale
  as glass, crossed behind her.
- **Two more white dogs in the shop windows (C18).** The fawn dogs' reflections came out of the pane as white as
  she is. In the glass they are red now, and she is the only pale one running along it.
- **The red collar of C10.** The torches of the corridor lit it the red of the jacket she had just lost. It is
  dark leather there as everywhere else. And while she looks up at the lever that has given (C10) and into the
  corridor (C11) her ears are folded, not pricked.
- **An eye in the sun of the poster (C19).** The raised ear of the printed dog had a pale inside the colour of the
  sun behind it: with the head torn off, a dark line above and another below looked back. It lies folded on the
  neck now, and it is an ear.

## Round 5 · 2026-12-26 · the user's verdict on the whole film: every shot again, and three paints that are really paints

What the user said of round 4, translated: «Basically I want a complete going-over, and apart from that there are
several faults. The main one is that these are three styles of drawing, aren't they? There is the painted one,
more of an oil: this is a fault, because it only looks like oil when the dogs are seen up close. The rest looks too
3D, you know? It doesn't have the work of an oil painting. Then the second style, where some parts are better and some
worse. Some parts have that 3D design, but it is sort of hidden under a more worked drawing style and doesn't look so
3D, so to speak. But in some parts, some of the models do give a little the feeling that a generic 3D model has been
taken and put there. Work on the animation, on the micro-details: for example when he takes the lighter, he holds it with
his finger over the lighter, something odd. Some of the gestures of the hands; and when the public is seen from behind and there
is the woman, her two heels turn, and it looks very robotic, as if they swivelled from one side to the other in an odd way. Some things are not
well looked after. When the little dog comes out through a hole it sort of collapses and goes
through the hole, something odd. The dog lacks a bit of personality; one doesn't manage to connect with the dog, with the greyhound.
And the trap part doesn't transmit what it should. The glass falling I had already mentioned, but I find it a
bit forced that it falls right there; that part of the script feels a bit odd to me. And in the last part there are several faults of drawing and
animation. But above all, that the anime can really be noticed, and that everything is well made: that the dogs don't seem to move so
unnaturally, that everything looks much more natural.»

### What it comes down to

| Point | Cause found | What is done |
|---|---|---|
| Oil only on the dogs seen close | the brush was in the dogs' skin and in nothing else; walls and floors were lit solids with a texture | `paint/oil.js`: the whole frame is painted, stroke by stroke, over an umber ground, darks first; eight pictures a second |
| Trap: «a generic 3D model» (this finish was turned down in round 6 and is gone) | light slid smoothly over every form, as in a renderer; circles of blurred light behind | `paint/spray.js`: three or four flat tones a form, one side cut and the other blown in dots, a brush line that is fat in the shade; a poster's rays instead of blurred lights |
| The anime does not show | the places had the grain of photographs and the cels a hairline | `paint/board.js`: places in flat poster colour, darker and calmer than the cels; the ink line half as thick again; the film grain nearly gone |
| Dogs that move unnaturally | in the gallop the trunk slid at one height with legs under it | `rig/run.js`: the trunk rises, pitches, folds and stretches, the neck and ears come late, no two strides are the same |
| The lighter (B14) | the thumb stood up, then lay on the wheel and stayed there | the wrist throws the lid open, the thumb strikes and gets out of the flame's way, down the side of the case. **Not true when it was written: the thumb went through the metal, see round 6** |
| The puppy in the hole (B20) | between two drawings the head and the chest were put before the iron; the edge was bent to hide it | it goes through in the round: the body stays behind the sheet; run-up, head low with the ears flat, up, one ear springs and the other never stands; its lips part under the nose like a dog's (they were a slot in a box, in every front view); the mother's flank no longer fills the picture for one drawing: the red of her jacket crosses its face |
| The shoes that swivel (B04) | whole bodies turned like turntables, all at once | feet that stand, stay; each does what that person does: she goes up on her toes as the dogs come and sinks when they have gone, the cane is lifted and struck, he leans after them; both her heels are towards us (in profile she had one leg) |
| No bond with her; the trap transmits nothing; the glass (B36) | a list of luxuries with her in between; the fire starts by chance | a proposal for the script, waiting for the user's yes |

### Proofs shown before anything is rebuilt

One moving shot or two of each paint. The other shots wait for the verdict on these.

| Paint | Shots shown | What to judge |
|---|---|---|
| Oil | A02 (the corridor), A05 (she lifts her head) | whether the sets look painted, not only the dogs |
| Trap | B04 (the public's shoes), B14 (the lighter), B20 (the puppy at the hole) | feet, hand and puppy now move like living things; the poster airbrush over everything |
| Anime | C05 (the gallop by the fire), C38 (the last close-up) | the cel look, and the weight in the gallop |

Checked: every clip looked at drawing by drawing; A04, A05, B20 and C05 painted twice in a different order (`tools/state.mjs`, one frame a shot; it found that a drawing kept by the cell's shots forgot where the painter looks, fixed). Not done yet: the detail gate, and the same test on the other 91 shots.

Seen while choosing the shots, to be fixed in the rebuild, not named by the user:

- C29 (the kiss on the bridge): her eyes are lost in the dark patch when she looks down, and the edge of the white on her muzzle is a row of teeth when she turns. It was going to be one of the proofs and was taken out.
- C27 (the ring of drones, from above): the pools of light round the dogs are flat white blots.
- A and B: the new paint is only checked on these shots; the fast ones of the trap (B01, B02) may look jerky at 12 drawings a second.

### The go-ahead, 2026-12-27

Shown: the seven proofs in motion with the song, stills of before and after, and the new story of the trap in six points (brief.md, «Round 5»).
The user: «Go ahead with everything». So the three paints and the story are approved, and the whole film is made again under `dev/ROUND5.md`.

Before it, all 95 shots were painted at three moments with the new finishes (`tools/audit.mjs`) and looked at one by one; the faults found, none of them named by the user, are the list
at the end of that file. What the shared base got first: the sign (`rig/sign.js`, check page `dev/cast-sign.js`), the hole of the fence at one size everywhere (a hand wide: the stadium's was three times the
one in B20), oil painted past the edge of the frame (it ended in a fringe of combed strokes), 24 drawings a second for the fast shots of the trap.

### What was made again (95 shots, 8 passes in parallel, one owner per section)

| Part | What changed | Where to look |
|---|---|---|
| Oil, A01–A15 | every shot painted whole; she and the puppy are seen first by what they look at; the hands of the harness and the muzzle keep the approved grips | A05 (she lifts her head), A09 (the birth of the sign), A10 (jacket and muzzle), A11 (she is led away before she can answer) |
| Trap, the runs | the sign: he lifts one ear, she answers with hers; every lap she looks for the hole in the fence, then speeds up | B05, B20, B26, B30 |
| Trap, the riches | each luxury is paid for by her: the yacht and the tighter collar, the vault and the broken pad, the car and the empty bowl | B11, B12, B21, B31 |
| Trap, the turn | one lap the hole is empty and she loses; no falling glass any more: the ringed hand takes the red jacket off its hook, and it is the puppy's size | B34, B35, B36, B37 |
| Trap, the fire | she causes it: he lifts his ear behind the bars, she breaks the lead, takes the hare; its cable throws the sparks that light the tickets | B38–B42 (the bite, B41, is drawn close first, then wide) |
| Flight, C01–C38 | anime boards behind crisp cels, an ink line of its own for the dogs, weight in the gallop, every dog of the pack with its own business | C05, C12, C20 (the city), C25 (the ring), C36–C38 |
| The end | the music stops dead at 4:19.45. The puppy lifts his ear with the last bars, nothing answers; in the silence her ear goes up, and stays | C38 |

### Checked by the lead before showing it

- Every shot looked at with its finish after its last pass, three moments or more each; the faces of the last shot at full resolution (a half-shut lid that fell towards the nose made the puppy scowl: turned the other way).
- Jumps between consecutive drawings (`tools/pops.py`): in the oil, every one of the 25 strongest is a cut, a change of pose or the torch coming and going.
- In the trap the jumps are cuts and falling things; one fault, the folded slip of B18 was a black brick for one drawing: the sky it is lit with rises as it folds now.
- On the way out of the stadium (C16) the ground of the yard vanished for the last six drawings: the test that dropped the fence when it left the frame dropped the ground with it
  (`rig/stadium.js`). With the ground back, the fallen light tower lay buried in the bank; it stands and falls from the ground's own height now, and is seen lying across the gap.
- The yellow leaf beside the worker's wrist in A10 was the far wall of his sleeve in the lamp: sleeves have a dark inside now (`rig/hand.js`).

Known and left: her muzzle is in blue shade in A03; in B05 she is small in his half of the picture; in B25 her fore legs cross for two drawings.

Shown on 2026-12-27: the whole film with the song, 1280 wide, 6300 frames, the second and the shot written at the bottom left. The copy in `render/` is silent and 960 wide (the brush strokes of the oil
make it heavy: at 1280 it was 86 MB). The final at 1920, without the label, waits for the user's verdict.

## Round 6 · 2026-12-28 · the user's verdict on round 5: the race made worse, faults that were called fixed

The user, translated: «Although now that I see it in your comparison images, I don't know what has happened to the "trap", because now it looks terrible.» «And the fault with the
lighter is still the same (the finger goes through the material of the lighter), the cat at the beginning appears out of nowhere... and other faults... and the worst of it is that you
have spent the whole day (literally) making it worse.»

### Causes, and what was done

| Point | Cause | What was done |
|---|---|---|
| The race looks terrible | a finish over the whole frame, proposed by the lead in round 5 and shown on three short proofs (few flat tones, dots, a brush line), on top of an airbrush that was already in the things themselves. Over 42 shots it made everything dark, dirty and hard, and nobody compared it with round 4 side by side before showing it | the finish is gone (`paint/spray.js` removed); the drawings of round 5 stay. The same 15 shots were compared raw, finished and in round 4 before deciding |
| A finger goes through the lighter (B14) | it had been judged by eye and reported as fixed. Measured now, there were two: the thumb, 3.4 mm deep in the lid at the start and up to 4 mm in the case from the strike to the end; and the FIRST FINGER, 6.5 mm inside the open lid during the whole shot, which was only found by measuring every finger after the thumb had been «fixed» again and shown. Then the cigar, once near, went through a corner of the lid | the case sits 10 mm lower in the hand, so that the first finger passes under the hinge and the lid stops on it (1.72 rad instead of 2.1); after the strike the thumb goes up and back, out of the flame; the second hand and its cigar are turned about the cigar's foot and pass in front of the lid. `tools/through.mjs` measures all the skin and the cigar against case, insert, chimney, wheel and lid at 21 moments: the only depths left are the press on the case (laid flat when drawn), 0.5 mm on the wheel as it turns it and 1 mm on the lid's lip as it flicks it, and one drawing of the cigar brushing the lid's corner by 1 mm. **Approved by the user on 2026-12-28 («Lighter approved»), from the clip at 1920 and six enlarged frames: this grip does not change again** |
| The cat (A01) | it was only drawn from 0.8 s on | it is on the sill from the first drawing |
| «Other faults» | found by four readers who had not made the film, one a quarter of it, each with the two faults above as the model of what to look for | the list below |

### The fault list

Each line was fixed by a worker and then looked at, enlarged, by the lead before it counted. Two that came back as fixed were not (the caged dog, the puppy's ears) and went back.

**Oil (A).** The caged dog of A06–A07 was in up to twelve pieces between the bars, its elbows 7 cm under the straw: one piece now in all 80 drawings, counted. The puppy's paws at the rail (A11), the bolts that never moved
(A07), the man's hand and sleeve (A07 as in A10), the bucket with nothing to hang from (A01), a strip of loose skin at her thigh and a lead that stopped short of his fist (A12): fixed. Left: the cut A09→A10, and the overcoat, grey in
A06 and A10b, over a sleeve that is olive in A07 and A10.

**Race (B).** Leads that ended in the flank or crossed her head (B12, B21, B24), two legs where there are four (B31), the wreath's bow sunk in her chest (B23), a paw that flipped over in one drawing (B12), a dial that changed at the cut
(B29), shadows away from the feet (B08, B13), the hem through the shoe (B11), the lamp's beams behind the dome (B27), an arm that came from nowhere and a thumb through the hook (B07), rings that appeared on the fingers (B17), a finger
through the slip (B18), the hat with no head (B19), the puppy's skull through the torn metal (B20), feet that slid as she got up (B22), the handler's arms and the jacket between two moments (B30), a jacket that grew (B36), hands that
vanished (B38): fixed.

The puppy lost his ears and part of his skull as he came out of the jacket (B37): 33 drawings in a row looked at, whole now; a dark wedge at his neck is left in one of them. A flat turquoise patch lay under her chest and belly all
through the race: a wrong depth in the airbrush's bounce light (`paint/deco.js`), one number, now a soft slate shade. In the last block, she went through the hare as she bit it and her open jaws held nothing at the cut to the anime (B42):
the teeth stay closed on its neck from the bite to the cut, and the third ear and the blade behind her are gone; the turn of her head at the finishing line happened in one drawing (B35): keyed drawing by drawing; the jacket ran out to
her jaw, let the thigh through and stood off a lump at her chest (`rig/dog.js`, so B02, B05, B06, B09, B26, B34, B35 at once); her paws showed their pads on the hare's back (B41); the traps of the false start were already open (B16); her
legs dissolved in dots (B02); two dogs ran in one line (B03): fixed. Left: a notch in the jacket's collar in one drawing (134.75) and a red speck under her jaw (87.92).

**Escape (C), first block.** Her foreleg went through the puppy once a stride (C04, C05, C13): she lifts her head and he swings ahead of the leap; nearest 9 units where it was 7 inside. With his hind legs drawn up he was then a white lump with
no legs: they hang half bent, the tail under them. The jacket's jump (C02), people cut at the hip (C04), the bars across her head (C02), the missing dogs at a cut (C15→C16), a dog's legs in shreds behind the grass (C13), heads that dropped
in one drawing (C14→C15), the hare's arm that joined itself (C01), the yacht's mast (C23), flames in the air (C24), one coat for the puppy, one leather for the collar: fixed.

**Escape, middle block.** As she bent over the puppy her legs went through his body (C28; 280 of 1211 points of him inside her): she stands astride him now, none inside, 1.3 cm at the nearest. Shut eyes were black blots (C29, C30): lids.
The dogs that fall under the beams changed from standing to lying in one drawing (C27): five or six drawings each. Her place and pose at the cuts C27→C28 and C30→C31, the lead that vanished after the flash (C29), her head that turned right
round in two drawings (C06), the lever that came down without her mouth (C10), twins in the corridor and the ring (C11, C26, C27), a beam that went out before its drone was hit (C09), a lame leg on the wrong side (C31), paws cut off flat by the
floor (C12): fixed. Left: her head is not quite in the same place at the cut C27→C28.

**Escape, last block.** On the dune the puppy was three films with cuts between them, and jumped at each (C34): one film now, from the push to the seat, and the strap he pulls keeps its length. A crease of her shoulder was drawn across
her muzzle and read as a strap (C36); her head and the puppy changed place at the cut to the last shot (C37→C38): her head comes down onto her paws and he settles against her, one pose on both sides of the cut. Chests cut off flat at
the sand (C34, C36), the light that changed between C36 and C37, the orange lump in her mouth (C20), dogs through the post (C19), a purple line on his cheek (C38): fixed. Left: the top of her skull is rather flat seen from in front (C21).

**The final, watched as it came out (1920, a picture every four frames).** Stretch by stretch while the next one was being painted, so that a fault costs one stretch and not the film. Found on the way: in the birth of the sign (A09) her
raised ear stood edge on to the lens and read as a peg on her head, just where the story asks to be believed; it is turned now, its broad side to us. A gesture the plot hangs on is judged by its silhouette at the size it has in the frame,
not by the joint's angle.
The trap, to frame 3960, then every hand that takes hold of something once more at full size, two or three frames apart. One fault of the very kind the user had named: as he takes the jacket off its nail (B36, frames 3314 and 3315) the red cloth came through
his half-shut fingers. The cloth gathers a moment after the hand shuts, so for two drawings the two shared the same place: until the fold is in the fist the hand is now painted whole in front of it. The rest (telephone, lighter, ticket, watch, cigar, snapping
fingers, the hands on the puppy) are clean.
The escape, to frame 4680. As she skids round in the corridor (C06, frames 4081 to 4089) the shade on her shoulder started as a spot alone in the middle of the white, violet with a dark heart: a wound, in a film that has none. Shade that is a small island
is painted lit now, and the shadow comes in when it joins the belly's. The hand with the telephone, every second drawing at full size: clean.
The escape and the beach, to frame 6120, every fourth picture and the doubtful ones at full size. Four more, all small, all in the quiet part, where there is time to see them: a dark patch with teeth on her breast while she looks at us (C30, two seconds:
the second, darker shade; there is one shade there now), a violet dot on her thigh under the light (C28) and one on the puppy's flank (C36), both gone with the same rule as in the corridor, and her head without ears for the first second and a half on the
beach, a ball seen from the crown (C36: the near ear stands up a little). And in the last shot (C38), only at the size of the final, the shade under her jaw came on and went off again within half a second when
the puppy pushes her cheek: her head rolled a little and carried the jaw across the edge of the light. It gives way without rolling now.

### Delivered

The whole film at 1920 × 1080 with the song, 2026-12-28: 6300 frames, 262.5 s, the joins between its parts compared frame by frame. `tools/blinks.py` was run over all of it, and its twelve strongest finds looked at (something changes and comes back while the
picture holds still): eleven are movement (an ear, a swinging lead, the hare going past) and one was the shade under her jaw, corrected. Left as they are, small: one drawing of her tail too dark (72.7 s), the lead longer in the escape than on the road to the sea, the teeth of
the shade's edge on her chest while she licks the puppy (C29). Waiting for the user's word on the race.

## Round 7 · 2026-12-28 · two faults the user saw in the final: the hare through her face, the fight with the drones

The user, translated: «I see a couple of errors. One is when the dog jumps on that rabbit: it's as if the rabbit goes through the dog's face, just before the change to the last part of the video. And then, when the dogs are
fighting the drones, it looks odd because there, I don't know, the confrontation between the dogs and the drones doesn't look realistic; it's as if the dogs throw themselves, but it doesn't look right, you know? That part looks a bit odd.»

### Causes, and what was done

| Point | Cause | What was done |
|---|---|---|
| The hare through her face (B41, B42, the start of C01) | posed by eye: her head and the hare had each been keyed on their own. Measured now (`tools/bite.mjs`: both skins as closed solids, how deep each is inside the other), its ears stood 2.5 cm inside her skull and 1.6 in her muzzle, its face 1.9 in her skull, and her fore paws up to 3.7 in its body | her head is worked out from the neck she holds: she takes it by the nape, from above and behind, both in profile to us; the chrome is crushed under her jaws; its ears are thrown clear of her on the blow, one down on our side, one forward past its head; the paws lie on its flank. She opens her mouth and lets go before C01's first gallop |
| The drones (C31) | six leaps on six beats in one wide shot: small dogs meeting small machines in the air, no contact to be seen, no weight, nothing that came of it | three near pictures of one action each, then the wide one, quiet. **Up** (beats 161–163): the blue one crouches under the beam, leaps, closes his teeth on an arm; the rotor bursts, the end of the arm flies off, the machine tips over with him hanging from it and comes down with his weight. **Down** (163–164.5): he slams it into the road, its lamp flickers and dies, he shakes it. **Apart** (164.5–166): the brindle and the red one hold an arm each and pull; one gains, then the other, the arm tears off and the red one goes back with it across his mouth |
| What the mouth holds | the point it was held by lay above the lips, so the machine hung from the air before the nose | the held point is worked out between the jaws, the jaws open by the thickness of the arm, and the arm ends there |
| A splash that hid the machine, flying rectangles | a ring of water 0.26 m across stood in front of the wreck for nine drawings; round a paw even a small one read as a cup of glass (seen only at 1920); the splinters were plain rectangles and read as confetti | the one under the machine is 0.11 m, those round the paws are gone; the splinters are pieces of blade and of shell |

### Measured and looked at

- The bite: over the frames measured between 3615 and 3768, only lips, mouth and teeth are in the hare, 1.5 cm at most, and 0.4 cm of the front of the muzzle, while she holds it (1.6 in one drawing, as her jaws open), and the hare is 0.6 cm in her lips. Before it, a paw presses 0.3 cm on its back. Everything else is at 0; from 3755 on nothing touches.
- The first pass had left the far ear inside the cage of the muzzle for two drawings: seen in a crop, not by the numbers (the tool measures her skin, not the cage). What crosses on the screen is a fault too, also when nothing crosses in space.
- `rig/props.js` was only added to: 110 frames of the other shots (two or more a shot, 960 wide) are the same, pixel by pixel, as before.
- The fight: every drawing from 5669 to 5764 looked at, at 1920 the ones where something is touched. Outside C31 the new parts are the same picture as the delivered film (39 to 51 dB).

### Delivered

The whole film again at 1920 × 1080 with the song, 2026-12-28: 6300 frames, 262.5 s. Only the frames 3600–3679, 3708–3799 and 5640–5799 are new; every other one is the very packet of the film delivered in round 6, and so is the sound. At the edges of what changed (3615, 3776,
5668, 5765) the new parts and the old film are the same picture (37.9 dB at the lowest, the noise of two encodings).

Three of the five parts of the leap did not render the first time (the page took over 30 s to load while other checks filled the memory), and the command ended without an error of its own because its output went through a filter: count the parts before joining them.
