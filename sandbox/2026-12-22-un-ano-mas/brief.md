# Un año más

A Christmas film for the social networks of a family workshop that makes fitted kitchens and wardrobes in Andalusia (since 1982). Vertical, 1080 × 1920, 40 s, 24 fps. On-screen text in Spanish.

## The idea

**The same shelf, photographed every Christmas from 1982 to 2026.** The camera never moves. What changes is the number candle: a child's first Christmas, the second, the third… up to the eighteenth; then the shelf stands empty for sixteen years; and in 2026 the same red «1» comes out of the drawer again. That «1», burning between the two white arches of the furniture, turns out to be the **i of the workshop's name**.

- The friend's black dot on a blank canvas is the first frame: a white drawer front and its black knob.
- The customer is the dot of colour: the red «1» is the only strong colour that is not a light bulb.
- One piece of furniture, several generations, told by what every family really has: a box of number candles in which the 1 is the most worn, because it serves for 1, for 10 to 19, and for the next child.
- «Un año más» is what the workshop thanks people for, and what every photograph is.

## Rules

- **No people, no figures, no silhouettes, no shadows of people.** Two looks were rejected: cartoon people («it looks like AI slop») and human silhouettes («this is scary»).
- Nothing moves by itself. A photograph is replaced by the next one on the beat; only flames, lights and the final camera live.
- Bright, warm, a product photograph. Never a lone candle in the dark, never black arches round a flame until the last shot: that reads as an altar.
- The arches always leave the number the same air, whatever its width: made to measure, without saying it.
- Fashions in lights change (painted bulbs, rice lights, cold blue LEDs, warm dots on a wire); the furniture does not. The oak turns from straw to honey.
- A star of cardboard and kitchen foil, made at five, stays on the wall for good.
- Text: «Su primera Navidad» twice, thirty-four years apart; «Gracias por acompañarnos un año más.»; «Feliz Navidad». No claims about the workshop, not even a slogan.
- The brand's lockup lives in `private/` and is never committed; the committed film ends on the arches and the candle alone.

## Timing

`film.json` is the only source: beats at 96 BPM (0.625 s, 15 frames), one row per photograph. Picture and score both read it.

| Beats | Seconds | What happens |
|---|---|---|
| 0–4 | 0–2.5 | A white page and a black dot. On the bell the light comes in: it is a drawer. The view rises to the shelf: 1982 |
| 4–8 | 2.5–5 | The lights go on one by one; nine more Christmases flick past with nobody on the shelf |
| 8–14 | 5–8.75 | 1992. The red 1. «Su primera Navidad» |
| 14–23 | 8.75–14.4 | 2, 3, 4, 5 (the star), 6, 7, 8, 9; at 10 the arches move apart to make room |
| 23–26 | 14.4–16.25 | 13: the numbers have turned their backs. «No quiere fotos». The music stops |
| 26–32 | 16.25–20 | 14, 15, 16, 17, 18, five knocks. The flames go out |
| 32–40 | 20–25 | 2010 stays: «Su primera Navidad fuera». Then 2011–2025, one photograph per tick of a clock. Nobody on the shelf; from 2017 one lamp fewer every winter; none lit, or even hung, in 2020; one left in 2025 |
| 40–48 | 25–30 | 2026. The old bulbs are back. The same red 1, shorter. «Su primera Navidad» |
| 48–64 | 30–40 | The view pulls back, black lacquer fills the arches and the candle stands between them as a letter. «Gracias por acompañarnos un año más.» «Feliz Navidad» |

## How it is made

`blender/kit.py` is the set (Cycles, path traced); `blender/plate.py` renders one photograph as separate lights in linear colour; `blender/comp.py` mixes the lights, draws the live flames and the ink, and develops the film; `film.py` is the edit; `music.mjs` plays the carol. Every framing is a crop of one camera, so the camera moves are exact.
