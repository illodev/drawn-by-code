# Stage 2: animate your shots

Your set is painted; now it becomes film. Read `../direction.md` again (the shot table with its seconds, the
continuity), then `figure.js` from `function person` to the end (poses, `act`, mittens), `keeper-pose.js` (header), and
the header of the cast files you need. Look at `dev/poses/out/stills/t_0.00s.png` (every pose of the keeper),
`dev/cycles/out/stills/*.png` (her cycles) and `dev/hands/hands.png` (the hands, final: do not redraw a hand).

## The cast

- `Keeper.pose(g, p, 'lit')`, `Keeper.act.*`. Neighbours: `Neighbours.<id>.pose(g, p, 'lit')`; passengers: `Passengers.<id>`;
  the girl: `Girl.pose`. All of them take the same `p` (from `Figure.act.*`), feet on y = 0, facing right, units 1190 = 1.75 m.
  To face left: `g.scale(-1, 1)` and give the light as she sees it: `L: Figure.flip(L)`.
- The light is per pose: `L: Figure.light({ to: [x, y], w: 0..1.3, cool: 0..1 })`: `to` = the direction the warm light COMES
  FROM, seen on screen; `w` its strength at that person; `cool` the night's rim. Someone far from any lamp has `w` ~0.1.
  Whoever holds a lamp gets extra on that arm by itself (`far.hold`).
- Lamps: the keeper's `Lamp.draw(c, on)` (origin: the top of its handle, where the fist holds it), the girl's and the neighbours'
  `Tin.draw` (`set/village.js`). Their light on things: `Film.pool`, `Film.lantern` in `film/time.js`.
- A dev scene for people needs in `uses`, in this order: paint.js, film/time.js, figure.js, wood.js, train.js, keeper.js, keeper-pose.js,
  cast/girl.js, cast/neighbours.js, cast/passengers.js, sets, film/<yours>.js (see `../scene.js`).
- If you need a pose nobody has: build the `p` yourself in your shot file (`{ ...Keeper.act.stand(), near: {…}, head: {…} }`); change
  numbers, not the skeleton. Something missing in a character: tell the lead, do not edit it.

## Acting, not moving

The user has rejected drawings that slide, hop or squash as a block («making a still image move does not turn it into an
animation») and movement that bounces on every change (rubber). So:

1. For each person in each shot write first an **exposure sheet** as a comment in your file: seconds, key pose, what they are thinking.
   A shot of 3–5 s has 3 to 6 key poses for whoever acts.
2. On twos: `const u = Film.twos(t)`; poses between keys with `Figure.blend(p, q, k)` with an ease; an **anticipation** before a move that
   has weight, arrival eased, what is loose arrives later (kerchief, coat, lamp swing). One accent per shot at most overshoots.
3. Feet that stand do not slide: a walk advances exactly its stride (`x = x0 + ph · 2 · stride / st · scale`, `st` = the part of a turn the foot is on the ground, 0.6 unless you change it; `act.walk`'s and `act.run`'s default strides are in `figure.js`).
   Check it: the planted foot at the same screen x in consecutive drawings.
4. Whoever waits still lives: breath (the neck 2–3 units, slow), a blink (0.1 s, not on a beat), eyes that go somewhere for a reason.
   Eyes lead, then the head, then the body.
5. Nobody in a group moves in step with the next: other phase, other size of step, one who looks elsewhere, one who arrives late.
6. Camera: one slow idea per shot (a push, a drift), already moving on the first frame and still moving on the last. Never zoom and pan for lack of an action.

## Depth and light

Write for each shot, in the file, the **depth order** from back to front, with everything that crosses something else (an arm over a shovel, a
hem behind a drift, the breath in front of the face). A person stands IN the snow: `Film` or your set gives the near lip of snow that hides
the soles, footprints behind, a contact shadow away from the light. A person in front of the lamp is dark on our side and rimmed on the
other. A figure that is composited must have the picture's hue: compare its darkest tone with the set's dark next to it.
Tangents: no post rising out of a head, no horizon through the eyes, no lamp just touching a hat.

## Check, in this order

- Stills at every key pose, at 1600, Read each: silhouettes, contact, hands, eyes, tangents. Then 2× crops of every face and hand.
- A contact sheet of consecutive drawings (every 2 frames over 1.5 s, 6 × 3 tiles at 480 px): the movement must read from the sheet; look for
  a pop (a drawing that jumps), a sliding foot, something that appears from nowhere.
- The first and the last frame of the shot beside the last and first of its neighbours when they exist (`../scene.js` renders any film second): screen direction,
  sizes, where the eye was left.
- `node engine/render.mjs … --from a --to b --size 960` of your shots only, never two renders at a time, never left running.

Report, at most 50 lines: the files; the shots with their seconds and what happens when (it is the cue sheet for the sound: every contact with its second);
the state at each end; ms per frame; what is still off, honestly, with the second where it shows.
