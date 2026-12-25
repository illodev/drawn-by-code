# Round 3: every shot made again, in real space

Read this whole file, then the files it names. It replaces `DRAFT.md` (still true there: rule 1–5, the plans of the places).

The user saw the draft and approved the idea, not the drawing: «everything that looks like a PNG that
moves», wrong perspectives, crude hands, not enough detail or texture. Three shots were rebuilt with a
body in space (B01, B34, C12: open `node tools/shot.mjs b1 --at B01`, `c2 --at C12`) and the user said of
them: «Ending A, and go ahead». **Those three shots are the bar.** Nothing in this round may be under it.
The list of what the user pointed at, shot by shot, is in `review.md` («Round 3»); they added that they
had left out many more, and that everything has to be reviewed, fixed, full of detail and well made.

## The five laws
1. **One lens.** A shot is a place in metres, seen through one camera (`rig/world.js`). Sets, objects, hands,
   shoes and dogs all go through it. No flat drawing is slid, scaled or turned to stand for a thing in space.
   Only what has no volume is painted straight on the frame: sky, glow, haze, sparks, dust, a wash of light.
2. **Things move from inside.** Weight shifts before a step, an overlap follows, a paw stays planted where it
   landed, cloth lags, a chain swings late. Fingers close one after another. Nothing glides.
3. **One light.** The lamps of the place light everything in it, and everything throws its shadow on the rest
   (contact under every paw, foot and object). What stands in front hides what is behind.
4. **Detail at every size.** Look at any 300 × 300 px of the 1920 frame: there must be drawing there: joints,
   rivets, chips, stains, stitches, wear where hands and claws have been, a second material, a reason. Not
   noise: things. Repeating a texture is not detail; break every repeat with something true.
5. **The three paints stay what they were** (`review/looks.jpg`): **A · gouache nocturne**: opaque touches,
   blue night masses, one warm lamp, values grouped, edges lost in the dark. **B · art-deco airbrush**: smooth
   gradients with a fine grain, chrome and gold, hard graphic shapes, black, cream, gold, one red. **C · '80s
   anime cel**: flat cel colours with an ink line on whatever moves, painted backgrounds, orange fire against
   violet night, rim light.

No lettering except the figures on the jackets. People are only what a dog sees: shoes, hands, rings, hat
brims, cut by the frame; no faces, no bare silhouettes. No brands, no video-game quotes. In the ending dogs
fall and she is hit, but **never blood, a wound, or a body in close-up**.

## The space: `World` (rig/world.js; a worked page: dev/cast-world.js)
Metres; x right, y up, z towards us. A dog's withers are at 0.72 m, her nose at about 0.75, eye at 0.8.
```js
const cam = World.look([0, 0.55, 3], [0, 0.6, -4], { mm: 32, roll: 0 });          // or World.camera({ x, y, z, yaw, pitch, mm })
const set = Stage.once('a1-cell', () => [...World.quad(…, 'floor'), ...World.put(World.box(…, 'wood'), { x, y, z, ry })]);
const lamps = [{ at, to, cone, color, power, reach, soft, still: set, key: 'a1-cell' }, { dir, color, power, span, about }];
const L = World.still('A03', env, () => World.shoot(set, cam, { style: 'gouache', mats, lamps, sky, res: env.k }));   // a lens that holds still: painted once
L.put(g); World.shadow(L, lamps[0], World.body(P, place)).put(g, 0.8); World.glow(g, cam, at, 0.9, '#ffb860', 0.8, [L]);
World.hound(g, cam, { x, y, z, turn }, P, { style: 'body', res: env.k, lamps, sky, behind: [L], jacket: 1, number: 1 });
```
- **Solids**: `quad box lathe cyl ball ring tube rod plate(outline, thickness, mat, { holes }) surf sdf`, each returns a
  list of pieces; `put(thing, { x, y, z, rx, ry, rz, s })`, `along(a, b)`, join lists with spread. `box(…, { b })` rounds its edges: nothing real has a sharp one.
- **Materials**: `mats: { name: { color, tex: World.texture(key, { w, h, ppm, paint, relief, deep }), gloss, shine, metal: 'chrome' | 'gold' | fn, mirror, glow, brush, pull, turn, size } }`.
  A texture's `relief` gives it real bumps under the lamps. In gouache `pull` (0 … 1) is how far a touch takes one colour from its middle: 0.4 keeps the joints of a wall, 1 loses them.
- **Styles of shoot**: 'gouache', 'deco', 'cel' (flat + ink: for whatever moves in C), 'painted' (C's backgrounds); an object `{ on: 'painted', … }` changes one.
- **Lamps**: `still`: things whose shadow map is made once (give a `key`); `cast`: moving things (`World.body(P, place)` for a dog). `sky: [above, below, how much]`. `air: { color, from, to, most }`.
- **Dogs**: `World.hound` lights her with the same lamps and hides her behind the layers. Styles: 'gouache' (slow, for one held picture), **'body'** (gouache whose touches stay on her skin: whenever anything moves), 'deco', 'cel'. `who: 'puppy'`, `coat`, `dye`, `cap: false`, `light`, `rimLight`, `haze`, `paint: {…}` for the paint's own options. turn 0 runs to the right, π/2 comes along +z (towards a lens that looks along −z), −π/2 goes away.
- Moving things apart from the set: their own small `World.shoot`, then `World.veil(layer, [L])`. `World.mirror(cam, 0)` for a wet floor or polished stone.
- Points: `cam.at(x, y, z)` → [px, py, metres away]; `World.from(place, p)`: a point of her body in metres; `Rig.mouth(P, x, y, who)`: a point of her jaws in her units (so whatever she holds hangs from there).
- Cost at 1920: a full set ≈ 3–6 s a frame when the lens moves, once per shot when it holds still; a dog 0.05–0.3 s. A lens that moves is worth its price; do not cheat it with a sliding plate. Keep a shot under ≈ 6 s a frame.
- Poses: `rig/pose.js` (what a pose is), `Run.pose(u, stride)` the gallop, `Moves.*` everything else (rig/moves.js).

## The files of this round (each has one owner; use the others', never edit them)
| File | Global | What |
|---|---|---|
| rig/moves.js | `Moves` | every move of the mother and the puppy that is not the gallop |
| rig/dog.js, rig/body.js, faces in paint/*.js | `Rig` | her head at any size: eyes that look, lids, lips, tongue, wire muzzle |
| rig/hand.js | `Hand` | hands with sleeves, rings, glove; their grips and actions |
| rig/shoes.js | `Shoes` | shoes, feet, ankles, trouser legs; hat brims, coats: people as a dog sees them |
| rig/kennels.js | `Kennels` | the yard, the corridor with its lever, the cell, the tunnel, for A, B and C |
| rig/stadium.js | `Stadium` | boxes and gates, the oval, the stand with its crowd, the rail, for B and burning in C |
| rig/outside.js | `Outside` | avenue, shop windows, billboard, bridge, city from above, fields, dune, beach |
| rig/props.js | `Props` | the hare on its rail, drones, jacket, lead, keys, telephone of today, drink |
| rig/riches.js | `Riches` | yacht, aeroplane, car, vault, cups, watch, telephones, record player, binoculars, lighter, cigar |
| paint/blaze.js | `Blaze` | fire, smoke, sparks, beams, dust, splashes in depth, for C (and the small flames of B) |
They return pieces for `World.shoot` and their `mats` for each style, so any section can put any of them in its shot.

## How to work
- **Reference first.** Before modelling a thing write at the top of your file its anatomy and ten true details of the
  real one, with its real measures. Then build; then look at it from four sides; then in the three paints it is needed in.
- Look: `node tools/shot.mjs <page> --at 1,2 --size 1280`; pages of the base are `dev/cast-<name>.js` (`Film.page = (g, t, env) => …`), pages of the film `film/<section>.js`.
  `--sheet`, `--clip`: see the head of tools/shot.mjs. Pipe through `grep -v readback`. **Read** the images it writes, and crops of them at 1920 (`ffmpeg … crop`), before believing anything.
- **Motion is judged in motion**: for anything that moves, a strip of 8–12 consecutive frames side by side, and each neighbour compared: what jumps, what slides on the ground, what goes through what, what does not move at all.
- Write, for each shot or page, the order from back to front and what passes in front of what; check each crossing in a crop.
- Pure functions of t: `Motion.rng('seed')`, never `Math.random`/`Date`; no state between frames. `save`/`restore`.
- Edit only your own files. If a shared file is wrong, work round it and say so in the report. Several agents share four cores: render only
  what you need to see, one browser at a time, small sizes first. No git. No paid services, no generated images, nothing downloaded into the repo.
- Code and comments in English, comments that say what something is for. The repo's code style is dense: long lines are fine.
- **You are not finished while your report would have a «still off» that a viewer can see.** Fix it, look again. Then report: the API with
  one line per function, the pages to look at, what you checked and how, what is honestly still weak.
