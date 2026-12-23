---
name: style-early-cg
description: Early CG style, in testing: computer animation as it left a mid-'80s graphics workstation. Real triangle meshes with their facets on show, flat shading that turns Gouraud and then chrome, wireframe, chiselled polygon lettering, a banded dusk sky and a light composite-video finish. Use it for '80s computer graphics, low poly, wireframe, polygons, retro 3D, chrome logos, music videos in that vein, or when working with styles/early-cg/.
---

# Style · Early CG

Reference so far: `sandbox/2026-12-22-twelve-triangles/` (style test, waiting for the user).

## Code

`styles/early-cg/early-cg.js` (`EarlyCG`): meshes on the CPU, a z-buffer in WebGL2, no
raymarching. About 0.25 s a frame at 1440 × 1080 without a graphics card.

- `EarlyCG.soup()`: every call adds real triangles and `s.n` is the true count. `box`,
  `lathe(profile, seg)`, `superq` (ball to rounded box), `tube(points, radii, sides)`,
  `prism(outline, z0, z1)`, `text('TRIS', size, depth)`; `at(p, r, fn)` for a local frame.
- `look({ smooth, gloss, chrome })`: 0/1 facets or Gouraud, highlight, mirror.
- `EarlyCG.wires()`: vector lines (light, not mesh); `wires.mesh(soup)` shows a mesh's edges.
- `renderer(env)` draws at the output's own size → `frame(g, { cam, ground, still, shadowStill,
  live, liveSet, castSet, lines, xray, mirrorAt, clip, inside, over, fade })`; a still thing can
  be moved without rebuilding it: `{ s: soup, M: EarlyCG.frame(p, r) }`. `look({ glow: 1 })` is a lamp. `still` soups are uploaded once, `live` ones every frame. `mirrorAt` is
  where the chrome stands: the place is rendered into a cube from there, so reflections are true.
- `EarlyCG.caption` draws the same alphabet flat, for counters. Only the glyphs in `GLYPHS` exist.

## Style rules

- **The number of sides is the drawing.** A cheap thing has 4 to 8 sides and flat facets; a
  rich one 36 to 60 and Gouraud. Nothing in between by accident, and no bevels to hide edges.
- One hard light from the front left, one flat dark shadow on the ground. No soft shadows, no
  ambient occlusion, no depth of field.
- Dusk palette: salmon to plum sky, cream stone, rose, ochre, plum shade. The lead's colour
  (teal in the test) belongs to nobody else in the frame.
- Colour bleeds sideways a little and the sky bands. No scanlines or tape damage in the scene
  itself: to show the film on a period television, pass the finished MP4 through
  `sandbox/2026-12-22-twelve-triangles/tools/tape.py` (`--look air|vhs|tube`).
- Motion on every frame (24), on splines; changes of mesh land on the beat, with the new
  mesh's wires lit for three frames.
- Forbidden: neon grids, sliced suns, outlines painted over performers, anyone else's
  characters, sets or shots.

## Style checklist

- [ ] The counter, if there is one, is the mesh's real size (a script, not a number typed in).
- [ ] The lead stands out from what is behind them in every framing.
- [ ] Chrome has something to reflect behind the camera.
- [ ] Flying triangles never hide the lead's face for more than a quarter of a second.
- [ ] Hands checked on `dev/handcheck` at every level of detail.

## Lessons

- 2026-12-22 · twelve-triangles · Chrome with nothing behind the camera reads as tinted glass. A row of houses that only the mirror sees turned it into metal; so did mipmaps on the cube, which removed the noise at grazing edges.
- 2026-12-22 · twelve-triangles · Budget as story needs a ledger first: the check script found the last level cost 14 642 triangles and the set could pay 9 932, before anything had been drawn.
- 2026-12-22 · twelve-triangles · A triangle in flight is turned so that its lit side faces the lamp, or half the swarm is black. Send the swarm round the character in two streams: through the middle it hid her for half a second.
- 2026-12-22 · twelve-triangles · Chiselled letters: mitre the joints of each stroke. Overlapping square-ended ridges leave a spike at every corner.
- 2026-12-22 · twelve-triangles · Render at the output's size. 720 × 540 scaled up looked period, but strings and finger joints were lost, and the full size costs only half as much again.
- 2026-12-22 · twelve-triangles · A line drawn on an edge must be pulled towards the eye by a fraction of its distance. A constant depth offset lets lines ten metres away show through 30 cm of solid.
- 2026-12-22 · twelve-triangles · A cast of pure solids with the face set in the body (box, cone on its point) belongs to one world; the first porter with a head and hair looked like any low-poly game.
- 2026-12-23 · twelve-triangles · One-sided triangles are a choice for people («seen from behind they are not there»), never a default for confetti, spray or debris: from behind those turned purple or vanished. Anything in flight has two sides in its own colour, the far one a little darker.
- 2026-12-23 · twelve-triangles · A small object that carries the story (one loose triangle) is lost against its own holder, stone and water. Light it a little from inside and draw its outline in pale light, always; and still turn its bright face to the lens when it changes hands.
- 2026-12-23 · twelve-triangles · A counter over a busy scene needs a dark edge all round the figures and a rectangle that every shot keeps clear: three viewers independently lost the number, or the object behind it, at the moments it mattered.
- 2026-12-23 · twelve-triangles · Gloss above about 0.15 on a flat, wide, warm plate turns it lemon yellow when the sun faces it. Keep wood matt and leave the shine to chrome and lathes.
- 2026-12-23 · twelve-triangles · An old-television look is a signal, not an overlay. Coding each finished frame as NTSC composite at 754 × 486, damaging it and decoding it gave dot crawl, late colour and ghosts for free, in the right places, at 0.65 s a frame and without drawing the 3D again. Offer three strengths on the same twelve seconds with the music and let the user pick.
- 2026-12-23 · twelve-triangles · A tracking slip that looked right in a still hid the clapping hands and the lead's body in motion. Keep the torn band under a tenth of the height and 0.6 s long, put it on hard cuts only (seven in 4:41), and never on a shot that carries the story or in the quiet ending.
