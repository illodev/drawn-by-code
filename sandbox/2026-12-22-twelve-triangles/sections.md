# How a section is made

The film is one file per section, made by different hands at the same time. It fits together
because nobody decides alone what must be the same everywhere. This page is the contract.

## What is already decided, and where

| What | Where | Who may change it |
|---|---|---|
| The story, shot by shot | `script.md` | the director |
| The clock: every beat's second | `song.js` (bar 0 = 47.25 s, 134.18 BPM, it breathes) | nobody |
| What everything is made of at each moment | `score.js`, printed by `node tools/state.mjs <bar…>` | the director |
| Where everybody stands at each join | `marks.js`, drawn by `tools/check-marks.mjs` in `dev/marks.svg` | the director |
| The light of the evening | `look.js`; you never set it | the director |
| Tris, people, dog, chip, loads, moves | `cast/*.js` | their owners (closed now) |
| The place, its moving parts, the ball | `set/*.js` | their owners (closed now) |
| The haul cameras and their clock | `haul.js` | its owner (closed now) |
| One section | `segments/<id>.js` | you, and only you |

If a shared file is wrong or falls short, work round it inside your section and put it in your
report under `requests`. Never edit it: somebody else is rendering with it at this moment.

## A section

```js
// 7 · THE SIDE NOBODY LOOKS AT (bars 33 to 43): what this file does, in two lines
Film.segment({ id: 's07', from: 33, to: 43, shots: [[33, 'They pay and leave backwards'], [35, 'From the other side'], …],
    setup(env) { return { … } },          // once: meshes that do not move
    draw(F, S) {                          // describes the frame at F.t. A pure function of F.t
        F.cam = { eye, at, fov };         // FIRST: people sold to a front ask where the eye is
        Marks.town(F, { skip: [] });      // the square, the well, the case and the heap, as the score has them
        Gang.show(F, P);                  // a person as the score has them (Film.folk + ropes and bows).
                                          // BEFORE Tris if they pay her
        Film.tris(F, P, { ends });        // Tris with every triangle that is hers now, and those arriving
        F.mirrorAt = [0, 1.15, 0];        // as soon as she has any chrome (bar 41 on)
    } });
```

`F` arrives with `t` (second), `bar`, `beat` (fractions), `i` (shot), `u` (0..1 through it), `sb`
and `st` (bars and seconds since the shot began), `frame`. Its other fields are listed at the top
of `film.js`. The easings, paths and pulses are in `Film.E`, `Film.seg`, `Film.path`, `Film.pulse`,
`Film.cam`, `Film.drift`.

- **The first line of every shared file is its manual.** Read the header of each one you use
  before calling it, and look at its sheet in `dev/*/out/`.
- **The score decides levels, never you.** `Film.tris`, `Film.folk`, `Plaza.draw`, `Purl.draw`
  (with `Score.n('purl', t)`) already ask it. If a triangle is flying in your picture, a deal of
  the score is under way: get its times from `Score.deals.find((d) => d.id === 'nose1')`, never
  retype them. A deal marked `quiet` draws nothing in the air by itself: your section draws what
  is seen (the spike, the peel, the ribbon).
- **Nothing loose that is not in the ledger.** No dust, no sparks, no confetti. A stamp is a slab
  that dips two centimetres and a ring of light on the ground.
- **At your first and last frame everybody is on their mark and in the pose of the join**:
  `Marks.pose(33, 'bap', F.beat)` is that pose, the same for both sides of the cut (leave it and
  come to it through `Film.seg`; who is out of the picture may be anywhere), `Marks.move(33, 'bap',
  43, u)` the way from one mark to the next. Your `receives` and `hands
  over` in the script say what else must match: the camera of a cut that has one (`Marks.CAM`),
  who holds what, who is in the air.
- **What stands is drawn once, by `Marks.town(F)`**: plaza, round of paving, case and heap. If
  your shot moves a part (arcade, hill, balls, bench, south, a fountain on shoulders), pass it in
  `skip` and draw it with `Props`. If somebody carries the case, `case: false` and `Props.case`.
- **Hits live on beats.** Read them with `F.beat`; a contact, a catch, a landing, a cut falls on
  its frame, and what leads to it starts before (wind-up 3 to 6 frames, a settle after).

## What the builders learned

- **Bows.** `Moves.BOWCAM` is one framing for the four bows (6–7, 24, 54, 109): that is what
  makes them a story. At 54 and 109 pass `flat: Score.folk('taper', F.t).flat`.
- **Claps.** The level of the clap is `Score.folk(name, F.t).handL`; at 0 there is no hand and
  the arms pass each other (`Moves.clapMiss`).
- **Gang.** After setting `F.cam` and the poses, `Gang.sink` for the paving under loaded shoes.
  A pulled rope lives between 0.5 and 0.65 m from the ground.
- **Haul is the clock of feet and loads**; `Gang` gives bodies and hands. In haul 4, Haul heaves on
  beat 1 and steps on 2 and 3: follow Haul. Crews walk from their marks to Haul's places before
  the first heave and back after the last. Outside `Haul.cam`, the long lens needs `near` ≈ 36.5
  and `hazeFrom` 58. In haul 3 houses, land and mountains each go through `Haul.horizon(bar, z)`,
  and the bench is skipped.
- **The sun changes sides** from 87 to 108 by itself (`look.js`), for those shots look towards −x.
- **The ball.** `Ball.meet` whenever Tris and the ball share the picture; `Ball.dress` in 31–33 and
  119–121. At 30 Tris ducks her curl and turns to it, or it goes through her.
- **The curl of 17.75**: `Film.tris(…, { only: (p) => p !== 'lock' })` + `Purl.spring`.
- **The chip.** Tris plays from bar 0 with `Chip.strum`; after 60 without it. The guitarist at 101
  is `Chip.guitarist`; `Splice.neck` starts standing at the bench and ends seated; after 98 her
  arms come down with `Chip.toward`.
- **The lamplighter on the hill** (39–41): the run is in `dev/props/scene.js` (`TAPER`), with
  `Props.overHill` for the camera. Move it into s07.
- **Seated Tris** is `Marks.sit(P)`; seated porters, `Gang.sit`. In the air at 51: `Marks.hop`.
- **A person's feet**: check the shoes against the paving at full size when they bend a knee; two
  corrections (folk and gang) can add up.

## The bar

1. **Every frame could be hung on a wall.** One idea a shot, read in half a second with the sound
   off: silhouette first, a clear foreground, middle and back, the subject never in the dead
   centre by accident. If the counter or a head is cut by the edge, it is on purpose.
2. **Alive and still precise.** Nobody freezes: a breath, a weight shift, a look; but one thing
   leads at a time and the rest is quieter. The people are the period's: solids that act with
   tilt, squash, brow and gaze. Nobody moves in step with a neighbour unless the script says so.
3. **Weight.** Feet are planted and do not slide; a load bends the one below; what lands dips.
   Heavy is `Gang.heft`, never taste.
4. **Hands hold.** Fingers close round the thing, the thumb opposes, nothing passes through
   anything. Crop every contact at full resolution from the film's own camera.
5. **Nothing goes through anything**: people, table, arms, guitar, ground, camera.
6. **The camera has a reason to move** and moves in one breath. Keep the eye at z < 11 except in
   the long lens of `Haul`, above 0.05 m, and never inside a solid.
7. **Not seen before.** If a shot reminds you of a film, a game, a music video or an advert,
   change it. `script.md` says under «Never» what this film may not do.

## Looking at it

```bash
node tools/look.mjs s07                              # 4 frames a shot with bar, second and count
node tools/look.mjs s07 --bars 35,35.25,36 --size 1440 --cols 1    # full resolution
node tools/look.mjs s07 --run 36,1                   # 12 frames in a row: is it moving well?
node tools/look.mjs s07 --mp4 --from 35 --to 37      # motion, 720 px
node tools/check-film.mjs --only s07                 # every frame: throws, NaN, count, jumps
```

Work in this order: the whole section blocked in simple poses and right cameras; look at every
shot; then acting shot by shot; then contacts and crops at full resolution; then runs of twelve
frames in a row round every hit, to see that arcs are clean and nothing pops. Five machines share
four cores: render stills while you work, short pieces of motion, never the whole section at full
size. Write files whole and valid (another page may load them at any moment).

A section is finished when `check-film --only` says PASS, its first and last frames match its
marks, and you have looked at every shot at full resolution and have nothing left to write under
«still off». A list of things still off is not a report: it is work.
