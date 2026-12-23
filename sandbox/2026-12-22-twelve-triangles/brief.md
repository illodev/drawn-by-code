# twelve-triangles

- **Style:** early-cg (new, in testing): computer animation as it left a mid-'80s graphics
  workstation. See «The look».
- **Format:** 4:3, 1440 × 1080, with no bars burnt in · 281 s · 24 fps, new motion on
  every frame (a computer never animated on twos)
- **Purpose / audience:** a music video. The user: «Let's prepare a new video, as a music
  video in the vein of "Money for Nothing".»
- **Status:** the whole film is animated (4:41, 4:3, cut to a track the user gave, kept in
  `private/`); the user likes it («It is really good, honestly») and chose to
  see it on a tube television (`tools/tape.py`, round 4). The render in the repo is silent.
- **Working title:** «Twelve Triangles» (a box, the simplest solid there is, takes twelve).
- **One-line idea:** in a town where everything is made of triangles, a street musician of
  only twelve is paid in triangles; each one makes her rounder and the town that gave it
  coarser, until she is perfect and there is nobody left with hands to clap.
- **Why this:** the technique is the story. In that decade the number of polygons was the
  budget, so detail is money that can be seen changing hands. One idea evolves for the whole
  film, and the last section undoes it with the same gesture.
- **The rule:** the total never changes. Every triangle she gains leaves something else in
  the frame, and the counter shows the real size of her mesh. This is written first as a
  model with no drawing in it and checked by a script over every frame.
- **References:** the decade's technique only (flat and Gouraud shading, wireframe, hard
  highlights, a sphere map for chrome, extruded lettering, one-inch tape). The music video
  the user named gives the period and nothing else: cast, place, story, colours and shots
  here are our own.
- **On-screen text (literal; language to confirm):** `TRIANGLES 12` (a running counter) ·
  `TRIS` (her name, extruded chrome, at the peak) · `TWELVE TRIANGLES` · the signature.
- **Signature (to confirm):** `illodev × Claude`
- **Music / rhythm:** open. (a) A track the user has: it stays in `private/`, is measured
  before anything is cut, and the committed render is silent, as in runnin-down-a-dream.
  (b) An original instrumental synthesised in code, free. (c) An original one generated with
  ElevenLabs, only after the user has seen the price and agreed. The times below assume 120
  BPM (2 s a bar) and move to the real track's bars once there is one.
- **Must NOT happen:** a scene, character, set or gag from any existing music video; lyrics
  on screen; neon outlines painted over a performer; people watching or talking about
  television; a modern render (soft shadows, ambient occlusion, depth of field, bevels); a
  VHS filter standing in for the look (cereal-ad already is that tape); a moral said in words.

## Cast and place

| Who | What they are made of |
|---|---|
| **Tris** | A teal box with two square eyes; at twelve triangles her limbs and her guitar are only lines of light. She keeps the teal, the square eyes and the way she leans back on beat four at every level of detail, so she is recognisable at 12 triangles and at 10 000. Her forelock is red, a crook that becomes a full curl. |
| **The baker** | All spheres: cheeks, belly, buns. The first to give, and the one whose loss is felt. |
| **The dog** | A poodle, the most expensive thing in town: every curl is a sphere. Ends as three boxes and still wags. |
| **The lamplighter** | Very tall and thin, a lathe-turned figure like his own lamp posts. |
| **The plaza** | A fountain with a turned basin, an arcade of round arches, a clock, an orange tree with its oranges. Dusk: salmon to plum sky, plum shade, cream stone (petrol-green shade swallowed her teal). |

## Script

| Time | Section | What happens |
|---|---|---|
| 0–4 | Wire | On black, twelve triangles are drawn one per eighth note, close into a box, and the box opens two square eyes. `TRIANGLES 12`. |
| 4–12 | The plaza | The band comes in and so does the town, smooth and expensive. Tris puts her open case down by the fountain and plays. People walk past. |
| 12–24 | The first coin | The baker stops, takes a triangle off his cheek and drops it in. It jumps to her face: a nose. `13`. Then one a beat: fingers, a chin, a lock of hair. His cheek now has a corner. |
| 24–36 | Good, and better | Triangles rain in by the handful and she turns from flat to smooth. Behind her, where she does not look, the fountain goes hexagonal, the arches turn into doors and the oranges into dice. |
| 36–48 | The star | The plaza rises into a stage and `TRIS` turns overhead in chrome. She is chrome too. In the reflection on her cheek the town is already boxes. |
| 48–54 | The top | The last chord. She is perfect. The camera goes round to what she sees: a wireframe town, arms raised to clap and no hands on them. A bar of near silence. |
| 54–70 | The solo | She pulls a triangle off her own cheek and flicks it with the pick: the dog gets a curl. Then one a note, faster and faster: water in the fountain, arches, cheeks, oranges. Every phrase leaves her with a harder edge. |
| 70–76 | Twelve | The whole town is round again and dancing round a teal box that plays better than ever. |
| 76–80 | Thirteen | The dog brings one back and drops it at her feet: a nose. `TRIANGLES 13`. Signature. |

## The look

- Real meshes through a z-buffer at 720 × 540, scaled up cleanly. Facets are never hidden: they are the subject.
- Three shading models used as three stages of wealth: flat, Gouraud (with its highlight
  that jumps between vertices), chrome with a sphere map. Wireframe is bankruptcy.
- One hard light, no cast shadows except a flat dark polygon under each figure.
- Moves by splines, with the overshoot-free glide of early keyframing; the camera flies in
  arcs no real crane could follow.
- Finish: composite colour bleeding on saturated edges, light enough that no facet is lost.
- No raymarching: measured at about 0.25 s a frame without a graphics card, so the whole film
  is some ten minutes.

## Next steps

1. ~~The user settles the story.~~
2. Style test, 6 s, silent: Tris at 12, 546 and 10 028 triangles while the plaza pays for it.
   **Done, to be approved**, hands included (`dev/handcheck/hands.png`).
3. The music, measured, and the script retimed to its bars.
4. The triangle ledger (model and check script), animatic, final.
