# Cast · gallop → `cast/gallop.js`, sheet `dev/cast-gallop.js`

The gallop of plate 75, whole. Existing in galga.js: `reach` (photograph 1), `flight` (2), `strike` (3), `launch` (9 ≈ 1).
Missing: photographs 4, 5, 6, 7, 8. In photographs 3 → 9 she turns her head up and comes a little nearer: normalise size with the body length and the numbered scale under her.

1. `gather1` (photograph 4: both forefeet down, hind legs folded up behind), `gather2` (5: forefeet carrying, hind legs coming under),
   `gather3` (6: one forefoot down, all four legs crossing under her), `gather4` (7: the second flight, all gathered under, back arched),
   `plant` (8: hind feet land ahead, forelegs go out). Trace them. Race jacket and `num` for each, as in `strike`.
2. **Registration of the eight** in the order `Cast.GALLOP`: strike, gather1, gather2, gather3, gather4, plant, reach, flight. Set `at` on all (for the
   ones in galga.js set it from your file by wrapping: `const f = Galga.D.strike; Galga.D.strike = (o) => ({ ...f(o), at: [x, y] })`; also launch and carry). The
   body must travel smoothly, rising and falling as in the plate (she is in the air in flight and gather4). Head angle and height must flow through the
   cycle too: override `head` (rot, x, y) where the photograph's head would make it nod wildly: a racing greyhound keeps her head low and nearly still.
   Judge it only in motion: a clip of 3 s with the ground's marks moving under her at the right speed (`Cast.gallop(t)` at t = 64–67 s for B, 160–163 s for C), and a strip of the eight.
3. The same eight with the puppy in her mouth: `carry_strike` … `carry_flight`: `Galga.graft` as in `D.carry` (jaw open, head a little higher, the puppy by the scruff), the puppy
   swinging a little late behind the body's rise and fall (`rot`), never through her chest or legs: move head and neck if it does. No jacket.
