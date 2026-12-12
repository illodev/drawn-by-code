---
name: style-goldwork
description: "Goldwork (in testing). Use for animated silk embroidery, gilt wire, brocade, stitched botanical ornaments or scenes in styles/goldwork/."
---

# Style · Goldwork

The first study is [Still Water](../../../sandbox/2026-12-12-still-water/). Look at its contact sheet and crop the eye at frame 0, the knot at frame 192 and the fins at frame 346.

## Code

- Copy the template with `node engine/new.mjs study --style goldwork`. It loads `goldwork.js` and the optional botanical patterns in `lotus.js`.
- Make the loom once in setup. In draw, call `begin({ x, y, zoom, roll, light, cloth })`, lay the pieces from back to front and call `print(g)`. Angles are radians, the camera looks at world (x,y) and dye values are RGB triplets in 0–255.
- Start with a map `(u,v) => [x,y]`. Across a patch u runs 0–1, along each strand v runs 0–1. Bend the map to animate the piece. Use the same map at u=0 and u=1 to couch the edges. Give the weave a physical length and a stable thread count.
- Use `patch(map, colour, { across, along, threads, length, alpha })` for silk. Colour may be an RGB function of u and v. Start with one thread per three logical units of breadth. Increase the mesh divisions where the light breaks into triangles.
- Use `cord(path, width, colour, segments, alpha)` for a winding or a vein. Width can be a function of distance along the path. Close the join with `bead(x,y,r,colour)`. Put `shade(x,y,rx,ry,alpha)` beneath raised pieces. A tinted shade can catch light around a bright bead.
- Start a radial composition with `Lotus.flower(loom,x,y,r,open,angle)`. The 0–1 opening drives four overlapping whorls. Use `Lotus.petal` for leaves as well, with a different three-colour ramp. Use the swimmer in `koi.js` as an example of a moving coordinate frame.

## Style rules

1. Midnight twill (#071825) carries the negative space. Put one warm silk (#d9201c) against a cool foil (#096885), with cream tips and wrapped wire (#e29f3a). Keep pure white for catches in polished beads.
2. Model the cut of each piece. Fan the strands towards the broadest part and close the sides at the tip. Use darker dye at the root and a fine second line just inside the hem.
3. Every highlight belongs to the direction of a thread or to the curvature of a bead. Use one slowly sweeping light across the whole piece. Anchor texture in material coordinates so it stays put through a turn.
4. Compose for an overhead camera. Reveal scale by pulling from a fastening to the whole motif. Carry a wave along a moving subject, let its extremities trail, and leave the supporting cloth in place.
5. Keep inscriptions short. Couch monoline capitals on the cloth and fasten their corners with knots. The template needs no external font.

## Checklist

- [ ] At full size the cloth has crossings, silk has plies, gold has windings and pearls have one small catch.
- [ ] Sweep the lamp. The glint moves continuously around the curved hem, without triangles or crawling stitches.
- [ ] Check the tightest turn and the first and last frame. Tails, loose ends and whiskers are attached, and the eye stays clear of the other swimmer.
- [ ] Look again at 640 × 480 and in the cover. The silhouette, warm/cool contrast and major veins survive.
- [ ] Run the engine review on the template and the experiment. Inspect a frame near each transition and the contact sheet.

## Lessons

- 2026-12-12 · Still Water. A normal computed separately in each triangle gave the gill a row of sharp steps in close-up. Average the incoming and outgoing tangents at each mesh knot and interpolate across the triangle. Reserve screen derivatives for filtering the weave.
- 2026-12-12 · A barbel that starts on the nominal contour can detach from a curved snout. Bury its root under the lip and draw the lip last. Inspect the root while the head is turning.
