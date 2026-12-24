# Brief for whoever draws people

Read, in this order: `../direction.md` (all of it), `styles/painted-light/paint.js` (the header and `form`),
`figure.js` (all: the bones, `person`, `act`, the mittens), `keeper.js` (how the approved head is drawn: the
model for every head) and `keeper-pose.js` (how a person is declared on the common bones). Then LOOK at
`out/el-ultimo-tren-plano-3.png`, `out/el-ultimo-tren-detalles.png` (the approved character and her details),
`dev/keeper/sheet.jpg` (line, flat, lit), `dev/poses/out/stills/t_0.00s.png` (her poses on the common bones), and at the
references of people in `/tmp/claude-0/s/174463181754/scratchpad/refs/klaus/` (`16a67329.jpg`, `9219a4d0.png`,
`c08ba2a8.jpg`, `dfc5f39d.jpg`, `f4b10c79.jpg`, `34e23648.jpg`, `2694a31e.jpg`): the MANNER only, never a character of theirs.

**The bar is the keeper.** Your people must look drawn by the same hand on the same day, and as different from
each other and from her as people are. The user has rejected twice «cute generic cartoon people» (dot eyes, pink cheeks, tube
limbs, one face with different hats) and also people as bare black silhouettes. So:

- **A person is a silhouette first.** Decide it as one shape with a line of action: a pear, a nail, a wardrobe, a question
  mark, a bell. Exaggerate one thing each (a neck, a belly, a jaw, shoulders, a coat that is too big). Straight against curve.
  Put all of them in a row in flat grey: if two could be confused, redraw one.
- **A head is a construction, not a ball**: skull and jaw of its own (long, wedge, potato, box, egg on its point), ONE big
  nose drawn as its own form (different in each: a beak, a bulb, a button, a ski slope, a potato), eyes as white balls in their
  sockets with small pupils, heavy lids or none, bags, brows as clear strokes, ears where they belong, a mouth with a corner and
  a shadow under the lip, hair as a mass with an edge, wrinkles as soft folds (never lines round things). Three quarters to
  the right, like hers. The light painted like hers: a shaded plane, one mass of lamplight, blood in the nose and the cheeks and
  ears, the cast shade of the nose and of the hat.
- `h.look`, `h.blink`, `h.brow`, `h.mouth` (`'shut' | 'smile' | 'o' | 'pant'`) must work in every head. `h.L` is the light
  (`h.L.d` = the direction it comes from, `h.L.w` its strength): use it at least to weaken the warm mass when `w` is low.
- **Clothes say who they are**: cut, thickness, patches, a scarf's knot, a fur collar, an apron under the coat, braces, a
  badge. Different lengths and widths of coat, trousers, skirts, clogs, felt boots. Night palette, each with ONE colour of their
  own, deep and a little dirty (moss, ochre, plum, brick, bottle green, mustard, slate, ox blood), never pastel, never
  the keeper's crimson on a scarf nor her blue cap. `Figure.mat(base, { … })` derives a cloth; adjust its tones by eye.
- Hands: `Figure.mitt` (mittens; change their wool with `arm.mitt`, a mat like `Figure.MAT.WOOL`). Bare hands only if you follow the skill
  `.claude/skills/hands/SKILL.md`; mittens or gloves are safer.
- Judge every character as line → flat → lit (`mode`) side by side, then the head alone at 2.5×, then at the size it has in the film.

If the common bones cannot do something you need, use the hooks (`behind, over, front, near`, `p.tool`, `p.last`); do not edit
`figure.js`; tell the lead in the report.

## Contract

`cast/<file>.js`, an IIFE with ONE global that maps ids to persons: `root.Neighbours = { ids: […], miller: Figure.person({…}), … }`.
`X.miller.pose(g, p, mode)` with `p` from `Figure.act.*` must work for: `stand, stroll, run, light, shovel, dig, sit` (check them all, in a
sheet). `D.s` gives each one's height (adult men 1–1.12, women 0.86–1, old people less, children 0.55–0.7: children get a bigger
head with `headS` and shorter limbs with the same bones).

Dev scene `dev/<file>/scene.js` (copy `dev/poses/scene.js`), with: t = 0 everybody in a row, lit, on the night's gradient, at the scale of the film (about
430 units tall); t = 1 the same row, flat, one grey (the silhouettes); t = 2 line | flat | lit of each; t = 3+i the head of person i at 2.5×; then poses.
Stills from the repo's root: `node engine/render.mjs sandbox/2026-12-24-the-last-train/dev/<file>/scene.js --at 0,1 --size 1600` →
`dev/<file>/out/stills/`. One render at a time, never leave one running. Nobody uses git, no paid services, no downloads into the repo, only your own files.

**Work in rounds and look at every image** (Read it): at least four rounds. After each, write down the three worst things you see and fix them. Ask
of every head: who is this? what are they like? would I recognise them from behind? Is any of them cute, generic, or simply less
drawn than the keeper? Finish with a report of at most 45 lines: the ids with who they are and `D.s`, extra parameters, what each one can
hold or wear, ms per figure, what you would still improve, honestly.
