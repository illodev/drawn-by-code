# The last train · direction

One page for everybody who works on the film. If something here is wrong or missing, say so in
your report; do not decide it alone inside your files.

## The story (approved by the user)

Christmas Eve, a blizzard. The **keeper** of a level crossing eats supper alone in her hut, waiting,
like every night, to lower the barrier after the last train. It does not come. She goes out with her
lamp and finds it stopped, half buried, people behind the glass. She digs with her hands; alone she
cannot. She runs to the village: everything shut, every family at its own table. She knocks; a **girl**
opens, and lights her own lantern. Another lantern, and another, until a row of lights crosses the
wood to the train. The passengers walk to the village between the lights. The keeper stays behind to
lower the barrier, as always. The girl comes back, takes her hand and leads her away. At the village's
table there was a chair kept for her.

No dialogue, no lettering except the title at the end («El último tren», signature «illodev × Claude»).
**What the film is about is the chair**: one chair and one bowl in A2, everybody else's lit windows in
C2, the empty chair in E2. Every shot has one action that can be told with a verb.

## Shots (film seconds; 80 BPM, a beat = 0.75 s = 18 frames; `Film.S`)

| Id | Time | Framing | What happens |
|---|---|---|---|
| A1 | 0–4.5 | Wide, the crossing in the storm | Barrier up, small hut left of the rails, one lit window, smoke torn off its chimney. Slow push towards the window (starts before 0, never stops dead) |
| A2 | 4.5–9 | Inside the hut, medium wide | She sits at her small table: one bowl, one chair, one spoon. She eats, stops with the spoon in the air, looks to the window (right): nothing passes |
| A3 | 9–12 | Close: the wall clock, then her | The minute hand jumps past the hour (9.75). Tilt/slide to her, already on her feet, cap on: she takes the lamp off its hook and it lights her face (11.0) |
| B1 | 12–15.75 | Wide side view, along the rails | She walks left → right against the wind, bent, lamp in front of her, holding her collar; the wind pulls coat and kerchief back |
| B2 | 15.75–20.25 | THE APPROVED SHOT (`shot.js`), the engine's nose now buried in a drift that lies over the rails | She raises the lamp and sees the train; at 18, in the music's silence, she understands: the lamp sinks |
| B3 | 20.25–24 | Close on two carriage windows from outside | Faces behind frosted glass; a child's hand wipes a hole in the frost and an eye looks out; her lamp's light slides over them |
| B4 | 24–28.5 | Medium, the side of the train | She digs at the drift against the carriage door with her mittens; what she takes out, the wind puts back. She stops, breathless, looks back over her shoulder (left): the village |
| C1 | 28.5–31.5 | Very wide, the wood | She runs right → left, tiny among huge trunks; her lamp throws the trunks' shadows round like spokes |
| C2 | 31.5–34.5 | Wide, the village square | Crooked houses, shutters closed, gold light in every chink, a dark tree in the middle. She comes in from the right, small, and stops: which door? One has light in the heart of its wreath (33.4): she goes to it, left |
| C3 | 34.5–39 | Medium, a door | She knocks (35.25, 35.5, 35.75). Nothing. Knocks again (36.75, 37). The door opens (37.5): warm light falls out over her; in it, a girl who comes up to her belt |
| C4 | 39–42 | Close, the girl in the doorway | She looks up at the lamp, past it at the dark, understands; takes her lantern from the nail and lights it (40.5). Light on her face. She is not asked twice |
| D1 | 42–45.75 | Same frame as C2 | The girl knocks and a door opens (42.75), the keeper another (43.5), and whoever comes out knocks at the next (43.9, 44.25, two at 45). The square fills with light |
| D2 | 45.75–50.25 | THE IMAGE OF THE FILM: very wide, high, the wood | A row of lanterns winds between the trunks, growing from the bottom left to the train's headlight, far right. The storm is going down |
| D3 | 50.25–54 | Medium wide, the side of the train | The neighbours dig in a row with shovels, she among them; the drift gives, the carriage door opens (52.5), gold light, the conductor hands down the first passenger |
| D4 | 54–57.75 | Medium wide, the path in the wood | The passengers walk right → left between two rows of neighbours holding lanterns; faces lit as they pass |
| E1 | 57.75–63 | Wide, then closer: the crossing, calm | The last lights go away to the left. She stays, turns the crank, the barrier comes down (59.25–60.75). Alone again. The girl comes back from the left (60.75), takes her mitten (61.58); the keeper puts her own cap on the girl's head (61.92–62.42). They go |
| E2 | 63–69 | Inside, the village's long table | Everybody at the table, passengers and neighbours mixed; one empty chair with a bowl before it. Three framings, one place: 63–64.5 wide, the girl leads her in from the right and the table turns to them; 64.5–66.75 close on her face, she finds the chair, hears it drawn back for her (66.08), and her face gives way; 66.75–69 closer to the table, she sits (66.75). The girl wears the keeper's cap |
| E3 | 69–75 | Very wide, the crossing, still night | Snow falling straight and slow; barrier down, the hut dark, the village's windows gold among the trees on the left, the train asleep on the right with its lamp low. Title 70.5, signature 72 |

**Screen direction, always:** the train is to the RIGHT, the village to the LEFT. Going to the train =
left → right.

**Continuity:** cap on from A3 to E1 (in A2 it hangs on its hook; in E2 the girl wears it). The
kerchief never comes off. Lamp in her FAR (left) hand whenever she faces right. Lantern of the girl:
smaller, tin, with four panes. Storm: `Film.storm(t)`: full until 39, then it dies down to 60.

## What is heard, and when (`sound.mjs` CUES, `music.mjs`): put the contact on these seconds

| Where | Seconds |
|---|---|
| Hut | clock on every beat 4.5–11.25 (0.75 s) · minute hand 9.75 · the lamp catches 11.0 |
| B1, her steps | a foot lands at 12, 12.75, 13.5, 14.25, 15 |
| B2 → B3 | the music holds its breath 17.7–18.6, comes back at 18.75 |
| B4, digging | a hand goes in at 24, 24.75, 25.5, 26.25, 27; she has stopped by 27.75 |
| C1, running | a foot lands every 0.375 s from 28.5 (8 steps) |
| C2 | two lonely piano notes: 32.25, 33.0 (looks at a door on each) |
| C3 | knocks 35.25, 35.5, 35.75 · 36.75, 37.0 · door 37.5 |
| C4 | the lantern off its nail 40.33, a shake, flame 40.5 (the theme turns to major on it) |
| D1, doors | 42.75 · 43.5 · 43.9 · 44.25 · 45 (an instrument joins at each of the first four) |
| D3, shovels | 50.25, 50.63, 51, 51.38, 51.75, 52.12 · carriage door 52.5 |
| E1 | crank and bell 59.25–60.75 · the pole lands 60.75 · the girl's motif 60.75–62.25 |
| D2 | the train's whistle, far off, when the line of lights reaches it 49.62 |
| E2 | the table falls silent from 63.75 (all of it by 64.5) to 66.75 (she looks at the chair: the tune waits for its last note) · she sits, and it comes, 66.75 |
| E3 | a bell 70.5 and 72 · last chord 72, silence by 74.9 |

If a shot is better with another time, say so in the report: a cue is one number.

## The look: Painted Light (`styles/painted-light/paint.js`, read its header)

References on this machine, to LOOK at and measure, never to copy a design from nor to commit:
`/tmp/claude-0/s/174463181754/scratchpad/refs/klaus/` → `446fda5d.jpg` (wood at night, a cart),
`ef4a8a73.jpg` (dock at night, two people lit warm), `8b22f13d.png` + `k_c.jpg` (workshop by lamplight),
`9151f092.png` (a table by candles in the dark), `ed4fa0f2.png` + `edfc0ec3.jpg` (post office),
`e8120ae3.png` (birches), `16a67329.jpg` (one face: line, flat, lit), `9219a4d0.png` (a raised arm).
**The bar is our own approved frame**: `out/el-ultimo-tren-plano-3.png` and its details
`out/el-ultimo-tren-detalles.png`. Look at both before drawing anything, and at `wood.js`,
`train.js`, `keeper.js` for how they are painted.

1. **A form is ONE flat tone.** The modelling is a narrow band at its edge (a crisp bright rim, then a
   soft, saturated core) and a few shadow masses drawn on purpose. Nothing is inflated, no gradients
   across a whole form, no outline.
2. **Drawing first:** straight against curve, silhouettes that taper and lean, things too tall, too
   thin, too fat; nothing symmetrical, nothing from a ruler. Crooked is in the design, never in a shaky line.
3. **One hue per picture**, saturated. Night: blues `#0e2840 #1b3d5c #21527a #236697 #2c77a8`, snow lit
   `#42a0d3`, snow in shade `#1f5f8e`; median light 0.30–0.36, saturation 0.65–0.72. By lamplight inside:
   `#0f0602 #301504 #542f0f #7b4c26 #a45a2c #ba7b42 #e8ab58`; median light 0.10–0.29, saturation ≥ 0.75.
   The other temperature only as an accent (a lamp in the night, a blue window in a warm room).
4. **Big masses of dark**, a near black frame in the foreground (a trunk, a beam, a door jamb), the light
   behind or in the middle, everything leading to it. The eye must know at once where to look.
5. **Depth is value:** far = lighter, bluer, simpler; near = darker, more drawn.
6. **Edges break into spray** (`spray`, `dot`) where light meets shadow; the tooth is fine.
7. **Snow lies on everything flat** outside: thick, with a lit top and a blue belly, and it overhangs.
8. **Detail that is true:** every thing is made of its own parts (a door: planks, hinges, a knocker, a worn
   sill, snow in the corners). Crop at 2×: there is still drawing there. But the calm zone where people
   act stays calm.

## Contracts

- Scene units 1600 × 900. `PaintedLight.res = env.k` is set by the scene. Every file is an IIFE that hangs ONE
  global on `window`. Deterministic: no `Math.random`, `Date`, state carried between frames; randomness is
  `Motion.rng('seed')`, never seeded with the frame.
- Sets: `set/<name>.js` → e.g. `Village.back(g)`, `Village.front(g)`: still plates with nothing animated in them,
  so that the shot can cache them with `Film.plate`. Everything that moves (a door that opens, a flame, smoke,
  a clock hand, a crank) is its own function with a parameter: `Village.door(g, i, open)`.
  People go BETWEEN plates: whatever somebody passes behind must be drawable on its own.
  Say in the file's header: the horizon's y, where feet can stand (y at a few x), the height in units
  of a 1.75 m person at each of those places, every lamp's position, what is calm.
- Shots: `film/<block>.js` → `Shots.A2 = (g, t, env) => {…}` with `t` the film's second. A shot paints the whole
  frame except `Film.finish`. It must be right when painted alone at any t, in any order.
- People move **on twos** (`Film.twos(t)`), held with `Film.hold`; camera, snow, light and smoke on ones.
- Budget: a frame under ~0.6 s warm at 1920. Cache still things; the cost of a form is its area.
- People are 1.75 m = 1190 figure units. In the approved shot the keeper stands at scale 0.585.
- Nobody uses git. Nobody edits a file that is not theirs (`paint.js`, `film/time.js`, `cast/*`, `figure.js`, other
  blocks' files): ask in the report. No paid services, no downloads into the repo.
- Your dev scene is `dev/<block>/scene.js` (copy `dev/wood/scene.js`), so that your stills never overwrite anybody's.
  Stills: `node engine/render.mjs sandbox/2026-12-24-the-last-train/dev/<block>/scene.js --at 1,2 --size 1600`
  from the repo's root → `dev/<block>/out/stills/`. Use `--size 960` while composing. Four agents share four cores:
  never more than one render at a time each, never leave one running.

## How to work

Compose first (flat masses, three values, at 960), look, move things until the picture reads as a thumbnail; then
paint; then crop everything at 2× and fix. **Look at every image you make** (Read it) and be your own hardest
critic: put it beside the approved frame and ask which is worse and why. At least three rounds. Things that
were caught before: a tangent behind the point of interest; coarse grain on small things; a glow falling on what is in
front of it; something that melts (`fade`) and shows what was painted under it; a prop drawn at a lower bar than
its neighbour; a tree over the one thing that matters.
