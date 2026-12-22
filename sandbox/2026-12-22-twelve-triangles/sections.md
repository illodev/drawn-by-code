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
        Plaza.draw(F);                    // the square as the score has it
        Film.folk(F, 'bap', P);           // a person as the score has them. BEFORE Tris if they pay her
        Film.tris(F, P, { ends });        // Tris with every triangle that is hers now, and those arriving
        F.cam = { eye, at, fov };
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
- **At your first and last frame everybody is on their mark**: `Marks.stand(33, 'bap')` gives the
  pose, `Marks.move(33, 'bap', 43, u)` the way from one to the other. Your `receives` and `hands
  over` in the script say what else must match: the camera of a cut that has one (`Marks.CAM`),
  who holds what, who is in the air.
- **Hits live on beats.** Read them with `F.beat`; a contact, a catch, a landing, a cut falls on
  its frame, and what leads to it starts before (wind-up 3 to 6 frames, a settle after).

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
