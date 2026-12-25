# The draft: the whole song, every shot in its place

**Superseded by `ROUND3.md`** (the ending changed: some dogs do fall there). Kept for its plans of the places.

The user approved the three looks (`review/looks.jpg`: open it first). This round is a **draft of
the whole film** (260 s, 96 shots): every shot with its picture, its action and its cut on the
music, so that they can judge the rhythm and the story. Not polished; but it is already this
film, in its three paints, and nothing in it may look like a placeholder.

Read: `brief.md` (story), `shots.js` (the script: every shot, its second, what happens),
`song.js` (the clock), `cast.js` (the dogs on call), `store.js` (painted plates), `film.js`.

## What must be true of every shot
1. **One action that is understood at normal speed**, without explanation. A viewer who has not
   read the script must be able to say what happened. If it needs a sentence, change the picture.
2. **A composition**: the thing that matters is the biggest, brightest or sharpest; the eye lands on
   it in the first half second (many shots last 1.5 s). Two shots in a row never share the same
   size and angle.
3. **Change inside it on the beat** (`Song.beats(t)`), and something moving from the first frame to
   the last. Never a still picture that slides.
4. **Depth**: at least a back, a middle and something near, each at its own speed when the camera moves.
5. The dog on the ground: her feet on the line, a contact shadow, light from the scene's source.
6. People are only what a dog sees: shoes, hands, rings, hat brims, always cut by the frame.
   Never a figure, never a face, never a bare silhouette of a person. No lettering anywhere but
   the figures on the jackets. No brands. Nothing that quotes a video game. No blood, no hurt
   animal: she is tired or afraid, never wounded.
7. Order from the back to the front written down for each shot, and checked in a crop where two
   things cross (a lead over a leg, bars in front of a face).

## The dogs: `Cast`
```js
const s = Cast.dog('deco', Cast.gallop(t), { number: 1, muzzle: 1, k: 2.4 });   // k: largest scale it is seen at
Cast.shadow(g, s, x, y, 2.4, { lean: -0.3, lay: 0.2 });
Cast.put(g, s, x, y, 2.4, { rot, flip, alpha, tint: ['#0c1a3e', 0.4], mul: ['#ff9a50', 0.5] });
```
(x, y) is the middle of her body on the ground line. She is ~390 units long at full stretch, ~180
high standing; the puppy ~125 long. Painting a new drawing costs 1–3 s once, then it is kept on
disk. So: few values of `k`, never a `k` or an option that changes every frame (scale in `put`).
`crop: [x, y, w, h]` (drawing units) with a large `k` for close-ups of a head. `coat`: white (none),
'black', 'blue', 'fawn', 'brindle', 'red' for other dogs (she and her puppy are the only white ones with cinnamon marks); `number` puts on the jacket: 1 red, 2 blue, 3 white, 4 green (the race: 2 is black, 3 brindle, 4 blue-grey), 5 orange, 6 black; `tint`, `mul` are cheap.
`Cast.gallop(t, lag)` gives the drawing of a stride a beat (lag 0..1 for the others, so that two dogs
never move alike); `Cast.cycle([names], t, fps)` any other cycle. A drawing that somebody is still
making comes out as `flight` or `pupAsleep` with a warning in the console: write the shot with the
right name and go on.

**Drawings** (side views face right; `flip` turns them)
- gallop: strike, gather1–4, plant, reach, flight (+ launch); with the puppy in her mouth: carry_strike, carry_gather1 … carry_flight, carry
- on the ground: stand, walk1–8, crouch, sit, lying, lieFlat, lieLick1–3, bendLick1–3, pull1–2, skid, leap, proud, pant
- puppy: pupAsleep, pupLie, pupSit, pupStand, pupLook (up on its hind legs, paws on a bar), pupKissed, pupFlat, pupRun1–4, pupCarried (pupSit, pupStand take `number: 1`: the jacket, far too big)
- other views: front1–3 (galloping at us), away1–3 (from behind), top1–4 (from above, heading right), face (her head from the front), pupFace; `Cast.eye(g, paint, x, y, size, { pupil, lid, look, reflect, muzzle })` an eye that fills the frame
- people: handLever1–2, handJacket, handBuckle, handLead, handReceiver, handLighter, handSnap1–2, handRail (`pose: { rings: 0–4 }`), handGlove, handWatch, handGlass, handFist, handPhone, handEmpty, handCigar; shoeOxford, shoeSpat, shoeHeel, bootWork, walkShoe1–6 (a shoe with its trouser leg, walking)

## Plates and props
`Store.plate(scope, name, env, [x, y, w, h], (g, k) => { … })` paints a layer once (scope = your section:
'a', 'b1', …), `Store.show(g, plate, dx, dy)` lays it down. Give a plate paint beyond the frame if it
moves. **The approved frames are the model and the source**: where a shot is in the same place, take
its layers out of `dev/gouache|deco|cel/scene.js` (copy the functions into your section file; do not edit
those) instead of drawing the place again. New sets and props are drawn with the paint's own tools
(`Gouache.stroke/line/lay/work`, `Deco.studio` → `Cast.air`, `Deco.track/stand/rail/tower/metal`,
`Cel.fire/billows/camera/brushwork`), or as a contour drawing painted by `Cast.dog(paint, { name, box, parts, marks, mats }, o)`,
which gives any object the light of the film. For the draft a set may be simple, never flat or empty:
big designed shapes, the right values, the paint's texture. Spend the effort where the eye goes.

## Places that come back
The same places return in another paint; the viewer has to recognise them, so their plan is fixed (x right, y up, z away, metres; the eye at a dog's height, 0.55 m).
- **The corridor of the kennels** (A02, A06, A07, A11 · C06, C07, C10, C11): seen down its axis; one vanishing point at (800, 400); 2.4 m wide, 2.6 m high, a barrel of brick; five barred doors
  (1 m wide, 1.6 m high, one every 1.6 m, the first at z = 2.6) on each side; one hanging lamp over the middle (z = 5); the arch of the exit at the far end (z = 11): moonlight in A, orange fire in C. **The lever**: an iron bar with
  a round grip on a toothed quadrant on the right wall between doors 1 and 2, at 1.15 m, horizontal when shut, down when open; from it a rod runs along both walls over the doors, with a bolt for each door.
  Hers is the last door on the left. Close on the lever: side on, the quadrant at the left, the bar reaching to the right towards the hand or the teeth.
- **The cell** (A03 … A10): as in the approved gouache frame (she at the left, puppy against her, nail with the jacket and muzzle on the back wall, barred door at the right).
- **The tunnel** (A12, A13 · C12): side on, a low vault of white tiles gone grey, a wall lamp in a wire cage every 3 m, a dark dado at a dog's height; everybody goes to the RIGHT, towards the light.
- **The box** (A14, A15, B01, B16, B28, B34, B38, C02): a narrow metal box, a gate of vertical bars that flies up; number over it on a round enamel plate.
- **The track**: the oval runs to the right along the near straight, the hare on its chrome rail outside it, the stand behind at the left, the great disc of the moon behind (approved deco frame; burning in the approved cel frame).
- **The rail of the stand**: a round chrome bar on a low wall; people behind it; the orange drink stands on it at the right, over the hare's motor.
- She goes to the right when she is taken, when she races and when she escapes; she goes to the LEFT only in C06, when she goes back for the others.

## Who draws what
a1: A03 A04 A05 A08 A09 A10 · a2: A01 A02 A06 A07 A11–A15 · b1 (the race): B01 B02 B03 B05 B06 B09 B10 B16 B25 B28 B34 B35 B41 B42 · b2 (what the wins buy; also `cast/things.js`): B08 B11 B12 B13 B15 B21 B23 B24 B26 B27 B29 B31 ·
b3 (the owner and her): B04 B07 B14 B17 B18 B19 B20 B22 B30 B32 B33 B36–B40 · c1 (the fire): C01–C05 C08 C13–C16 C23–C25 C32 · c2 (the kennels opened, the drones): C06 C07 C09–C12 C26–C31 · c3 (the road, the sea): C17–C22 C33–C38.
Neighbours at a cut that has to match: call their shot with `Film.shot(g, Film.byId('B42'), t, env)` (load it with `--with b1`).
`cast/things.js` (by b2) puts the riches in `Galga.D` as contour drawings that any paint can paint: yacht, car, plane, cup, vaultDoor, watch, wheel, drink (the tall orange one), hareSide (the chrome hare with its arm), each with `mat`s.

## Files, commands, rules
- Your section is one file, `film/<section>.js`, wrapped in an IIFE: `Film.add('A03', (g, s, sh, env) => { … })`;
  s = seconds since the cut, sh = { a, b, len, u, t }, t = film second. 1600 × 900. Pure function of t
  (`Motion.rng(seed)`, never Math.random); no state between frames; if you `save`, `restore`.
- Look: `node tools/shot.mjs <section> --at 12.5,18` (or `--at A03`: its middle)` · `--sheet A03` or `--sheet 63.4-70 --every 0.25` · `--clip 63.4-70`
  (then a sheet of it) · `--size 1280` default · `--with a,gouache` loads another section or paint. Read the images it writes.
- Edit only your own files. No git, no paid services, no generated images. If a shared file needs a change, say so in the report.
- Code and comments in English. Another dozen agents work beside you on four cores: render only what you need to see.
- A frame of a finished shot should cost under 150 ms once its paintings are kept.
