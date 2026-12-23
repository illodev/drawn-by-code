# Un año más · review

### Round 1 (user) · a first film, rejected

A complete film with a family of flat puppets cut from wood veneer, in sets full of small props. The user stopped it:

> «I don't like the drawing style, and I don't think it's up to standard; it looks like AI slop.»

- It was thrown away whole. Cute generic people with a material texture over them are the default answer, and it shows, however careful the texture.
- The film had been drawn, animated and scored before the user had judged a single finished shot of its look.

### Round 2 (user) · the people as shadows, rejected

The same story told by realistic human silhouettes on a white wall, with nobody casting them. The user, about the first test picture:

> «This is scary.»

- No figures of any kind from here on. A body without a face, large and dark on an empty wall, is a presence, whatever the story says.

### Round 3 (auto) · four ideas without people, judged before drawing

Four directions written by separate agents and read by three judges (a viewer, a craftsman, a storyteller). «One photograph of the same shelf every Christmas» won. What the judges found and the film adopted:

- A lone flame between two black arches in the dark is an altar. The arches stay white until the last seconds, the room is bright, coloured lights are in every shot, and only one candle is red.
- No wax running down in red, no hundredth birthday, nothing that moves by itself.
- Christmas has to be explicit from the first photograph, not from the last.

### Round 4 (auto) · the set, one light at a time

Path traced in Blender, every photograph kept as separate lights, so that bulbs, flames and exposure are played in the edit.

| Seen at full size | Changed |
|---|---|
| A notch on top of the 4 and a tooth where the stem of the 5 met its bowl | Both drawn as one continuous stroke |
| Bulbs and rice lights burnt to pastel by the film curve | A third of the glow in the glass, three times the lamp beside it: the glass keeps its colour, the wall gets the light |
| The foil star was a flat grey sticker with a drawn edge | A folded card with ridges, and a darker room for whatever shines: the foil now breaks into black, white and the colours of the bulbs |
| Cords of the rice lights with visible corners | Three times the points |
| Second digits in ivory disappeared into the white wall | Beeswax yellow |
| 11 and backwards 13 collided with the flag of the 1 | A pair with a flag in it gets its own gap |
| Lacquer front on the arches measured along the stroke's centre jumped at the junctions | An arrival time worked out leg by leg and bow by bow, painted only where the two renders differ by paint |
| The last shot showed one string of lights and a lot of bare wall | Pulling back finds the lights of every other age hung above, each on its beat |
| Closing lines too small for a phone | «Gracias…» up 40 %, «Feliz Navidad» up 80 %, each on its own drawer front |

Measured on the small preview of the whole film (270 px wide; the full-size render is still to be checked): no more than one change of brightness over 10 % in any second (limit 3); the cuts are all on the beat grid of `film.json`.

The carol's melody was compared note by note with a published flute score: verse and refrain are identical. **Nobody has listened to the score**; it has only been measured.

### Round 5 (auto) · the whole film, first time at full size

- Gloss black letters on a white wall reflect it and turn grey: the lacquer is satin now, and black.
- Smoke in front of a white wall is a shade, not a glow: it darkens the wall as it rises from the wick.
- Without the brand (`--no-brand`, the version in this repository) the arches stay white: black, they spell the shop's name.

### Round 6 (auto) · five fresh reviewers and a sceptic

Five agents who had not made the film read it in stretches, one of them only as a viewer with a phone and no sound; a sixth tried to refute each finding on the frames. All but one were real.

| What they saw | Changed |
|---|---|
| The line that explains the film and the closing greeting sat where Reels, TikTok and Stories print their own text | Year, lines and greeting moved up the drawer fronts; the year is 30 % bigger |
| 18, flames out, cold light, an empty shelf: with the sound off it can be read as a death | 2010 stays on screen for more than two seconds and says «Su primera Navidad fuera»: the line of the first candle, one word longer. The years after it fly past, six to a beat |
| The candle and the wall behind it went dark in two frames in the middle of the last move | Its 25 states of wear existed with white arches up to the 12th and with black ones after it. All of them exist in both now, and the film crosses from one set to the other with everything else |
| Black lacquer cut by a ruler-straight line in the middle leg of each m | The arrival time is the shortest way through the wood (fast marching from the foot beside the candle), so the front splits by itself where the strokes split |
| The camera moves strobed: 65 px a frame, every frame sharp | Half a frame of exposure: camera positions added in linear light before the film curve, grain once at the end |
| Painted bulbs turned pastel when lit: a red one looked pink | The light in the glass is limited keeping its hue; the wall round it keeps its glow |
| The lights were supposed to die year by year and halved once in 2019 | Every lamp of the last string has its own switch: one fewer each winter, none in 2020, a single one in 2025 |
| The light that comes in on the bell read as a shadow sliding over the page, five frames late | It starts on the bell, its front is brighter than the page, and the drawer arrives bright and settles while the camera rises |
| Orange sticks for wicks; a grey ghost of the knob; specks in the foil; black rings round lights while the camera moves | Retouched once, where each photograph is loaded: charred wick with an ember at its end, one knob, specks replaced by their surroundings, layers resampled as film would hold them |
| The 5 had a knuckle and the 3 a block in the middle | Both outlines drawn again |
| The eighth bulb of 1982 never lit: its beat is the cut to 1983 | It lights with the seventh |
| The tagline off centre and roughly traced | Drawn again as strokes measured on the logo, on the axis of the candle |
| The MP4 a hair greener than its frames | `accurate_rnd+full_chroma_int+full_chroma_inp` in the encoder's scale filter |
| *Refuted:* an LED cut in half by the flame in 2005 | The string was moved aside anyway, since its neighbours were being taken again |

### Round 7 (auto) · the corrections, checked by three more pairs of eyes

Nothing left that had to be fixed; what they found came mostly from the fixes of round 6.

| What they saw | Changed |
|---|---|
| Without sound the backwards 13 is read first as a mistake | The photograph gets its caption, like the others: «No quiere fotos» |
| «Su primera Navidad fuera» stayed on under 2011 to 2016, where it is not true | It belongs to 2010 alone and leaves on the cut |
| A pink stain with an edge on the wall round the last bulbs | The limiter of the glass started at a threshold and touched the wall: now it grows from nothing, and only in the glass |
| The blur of the camera moves was a comb of 4 px on thin things (the wire, the sockets) | One camera position every pixel and a half |
| The wall beside the candle still jumped 8 % on one frame, on landing | The candle's own plates lacked the light of the upper strings: it is added, and the patch leaves in six frames |
| A loose hairline under the knob, and its side olive | Its side is painted only where it is seen, above, with the colour of its face |
| 2023 and 2024 had the same two lamps lit | One fewer every winter from 2017, without exception |
| The thread of the star ended in mid-wall | A pin |
| The review tool warns of a cut off the beat at 22.34 s | On purpose: 2011 is a sixteenth, where the clock starts to run |
