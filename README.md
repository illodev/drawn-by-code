# drawn-by-code

![drawn by code](sandbox/2026-09-24-readme-cover/render/cover.gif)

<sub>This cover is itself drawn by the repo: the paper kit tears the tiles and the hand, and the carousel shows thirteen styles as polaroids, each painted by that style's own template ([readme-cover](sandbox/2026-09-24-readme-cover/)).</sub>

Animations and videos made **with code** by Claude. JavaScript paints every frame on a
`<canvas>` (2D, or 3D through WebGL2), deterministically. Chromium and ffmpeg render the
frames to MP4. No After Effects, no AI-generated video: every torn edge, fingerprint and
hand is code.

**The goal: push Claude's knowledge and visual limits as far as they go.** How far can a
language model get as an animator, with nothing but code: paper that tears like paper,
hands that hold a mug the right way round, clay that looks like clay, a replica you have
to zoom into to tell apart? Every experiment here pushes that edge a little further.

The repo is both a **toolbox** (engine, styles, Claude skills) and a **test bench**. Every
experiment in `sandbox/` goes through an automatic review (real frames, determinism,
rhythm, motion) and through human feedback. What is learned goes back into the skills, so
every test improves the next one.

## A hub for styles: contribute

The idea is for this to become a **hub**: a growing library of animation styles, each with
its drawing kit, its template, its skill (the rules and the checklist that keep it
consistent) and the videos that prove it. Styles and skills are yours to add and improve,
by pull request:

- **A new style:** risograph, pixel art, isometric, whiteboard, stained glass, woodcut,
  anime, a style no one has named yet.
- **A better existing style:** more detail, a fixed pitfall, a new pose for the hands, a
  faster kit, a lesson learned the hard way.
- **The engine and the skills:** tools, review checks, sound, transitions, the process.

Every contribution follows the same loop as everything else here: a render, frames looked
at, a review. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Why it is all public

A lot of impressive AI-made videos get posted with no prompt, no skill and no word on how
they were made. We respect that choice, but we think everyone would learn faster, and the
field would grow faster, if that knowledge were public.

So nothing here is hidden:

- **Code:** the engine and every scene.
- **Skills:** the ones that direct Claude, including their rules, checklists and pitfalls.
- **The process:** every experiment's brief, its rounds of review with the feedback that
  drove them, and the lessons that came out of them.

If a video here makes you want to try something, everything you need to make it, or to do
it better, is in this repo. And if you publish a video made with AI, consider publishing
how you made it too.

## Gallery

<table>
<tr>
<td width="33%" valign="top">
<a href="https://illodev.github.io/drawn-by-code/sandbox/2026-12-12-the-first-breeze/render/the-first-breeze.mp4"><img src="sandbox/2026-12-12-the-first-breeze/render/the-first-breeze.gif" width="100%" alt="Brizna runs beneath a flowering cherry on the back of a flying whale"></a><br>
<b><a href="sandbox/2026-12-12-the-first-breeze/">The First Breeze</a></b><br>
<sub><a href="styles/painted-fantasy/">Painted Fantasy</a> · 22.5 s · <a href="https://illodev.github.io/drawn-by-code/sandbox/2026-12-12-the-first-breeze/render/the-first-breeze.mp4">mp4</a> (with sound)</sub><br>
<sub>Brizna follows a golden seed to the edge of a meadow and wakes the whale beneath it.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-12-12-still-water/"><img src="sandbox/2026-12-12-still-water/render/still-water.gif" width="100%" alt="Still Water · two embroidered koi circling a lotus"></a><br>
<b><a href="sandbox/2026-12-12-still-water/">Still Water</a></b><br>
<sub><a href="styles/goldwork/">goldwork</a> · 16 s · <a href="sandbox/2026-12-12-still-water/render/still-water.mp4">mp4</a> (with sound)</sub><br>
<sub>Two silk koi wind gold threads around a pearl. When the threads meet, a lotus opens.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-11-19-souvenir-test/"><img src="sandbox/2026-11-19-souvenir-test/render/souvenir-test.gif" width="100%" alt="Recuerdo de Andalucía"></a><br>
<b><a href="sandbox/2026-11-19-souvenir-test/">Recuerdo de Andalucía</a></b><br>
<sub>souvenir · 17 s · <a href="sandbox/2026-11-19-souvenir-test/render/souvenir-test.mp4">mp4</a> (with sound)</sub><br>
<sub>A memory of Andalusia told by its painted things: the camera dives ever faster, turning, through clouds of relics, flowers and seven worlds that float loose, to the full moon.</sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="sandbox/2026-11-17-micrograph-test/"><img src="sandbox/2026-11-17-micrograph-test/render/micrograph-test.gif" width="100%" alt="Micrograph"></a><br>
<b><a href="sandbox/2026-11-17-micrograph-test/">Micrograph</a></b><br>
<sub>micrograph · 37 s · <a href="sandbox/2026-11-17-micrograph-test/render/micrograph-test.mp4">mp4</a> (with sound)</sub><br>
<sub>One session at an electron microscope, from an amoeba down to virions adrift on black. Every shot is one grey signal seen by an instrument made of code, and tinted afterwards.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-11-16-lightfield-test/"><img src="sandbox/2026-11-16-lightfield-test/render/lightfield-test.gif" width="100%" alt="Lightfield"></a><br>
<b><a href="sandbox/2026-11-16-lightfield-test/">Lightfield</a></b><br>
<sub>lightfield · 30 s · <a href="sandbox/2026-11-16-lightfield-test/render/lightfield-test.mp4">mp4</a> (with sound)</sub><br>
<sub>Five lights, from a sunrise over the edge of the Earth to a filament that lights the title. Nothing is drawn: each scene is light, photographed by a camera made of code.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-11-14-pier-pressure/"><img src="sandbox/2026-11-14-pier-pressure/render/pier-pressure.gif" width="100%" alt="Pier Pressure"></a><br>
<b><a href="sandbox/2026-11-14-pier-pressure/">Pier Pressure</a></b><br>
<sub>skate toon · 32 s · <a href="sandbox/2026-11-14-pier-pressure/render/pier-pressure.mp4">mp4</a> (with its theme song)</sub><br>
<sub>The opening of a cartoon that never existed: four kids chase a one-eyed gull down the pier, in the look of a late-'90s extreme-sports show, animated on twos.</sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="sandbox/2026-11-11-runnin-down-a-dream/"><img src="sandbox/2026-11-11-runnin-down-a-dream/render/runnin-down-a-dream.gif" width="100%" alt="Runnin' Down a Dream"></a><br>
<b><a href="sandbox/2026-11-11-runnin-down-a-dream/">Runnin' Down a Dream</a></b><br>
<sub>cereal ad · 4 min 24 s · <a href="sandbox/2026-11-11-runnin-down-a-dream/render/runnin-down-a-dream.mp4">mp4</a> (silent: the song is not ours)</sub><br>
<sub>A full videoclip for Tom Petty's song as a '90s cereal commercial on VHS: the Devil chases the band from Route 66 to the moon for one signature.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-11-04-red-thread/"><img src="sandbox/2026-11-04-red-thread/render/red-thread.gif" width="100%" alt="The Red Thread"></a><br>
<b><a href="sandbox/2026-11-04-red-thread/">The Red Thread</a></b><br>
<sub>sumi-e · 68 s · <a href="sandbox/2026-11-04-red-thread/render/red-thread.mp4">mp4</a> (with sound)</sub><br>
<sub>A river village splits into two banks, and a red kite carries one thread back across the water. Its title on screen is «El hilo rojo». Japanese ink on washi, every brushstroke drawn in code.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-09-25-physics-history/"><img src="sandbox/2026-09-25-physics-history/render/physics-history.gif" width="100%" alt="A Brief History of Physics"></a><br>
<b><a href="sandbox/2026-09-25-physics-history/">A Brief History of Physics</a></b><br>
<sub>risograph · 67 s · <a href="sandbox/2026-09-25-physics-history/render/physics-history.mp4">mp4</a> (with sound)</sub><br>
<sub>From Galileo's telescope to Schrödinger's box in one continuous chain of objects, with the same cat in every scene.</sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="sandbox/2026-09-26-pyramid-engraving/"><img src="sandbox/2026-09-26-pyramid-engraving/render/pyramid-engraving.gif" width="100%" alt="The pyramid that makes skies"></a><br>
<b><a href="sandbox/2026-09-26-pyramid-engraving/">The pyramid that makes skies</a></b><br>
<sub>engraving · 64 s · <a href="sandbox/2026-09-26-pyramid-engraving/render/pyramid-engraving.mp4">mp4</a> (with sound)</sub><br>
<sub>A plate of the «Description de l'Égypte» comes alive: the pyramid opens into thousands of blocks and the camera flies through a temple without a cut.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-09-24-opus5-riso/"><img src="sandbox/2026-09-24-opus5-riso/render/opus5-riso.gif" width="100%" alt="opus5-riso"></a><br>
<b><a href="sandbox/2026-09-24-opus5-riso/">opus5-riso</a></b><br>
<sub>risograph · 28 s · <a href="sandbox/2026-09-24-opus5-riso/render/opus5-riso.mp4">mp4</a> (silent)</sub><br>
<sub>A 1:1 study of <a href="https://x.com/kevin_t_ngo/status/2099477219877978289">a risograph film by Kevin Ngo</a> (<a href="https://x.com/kevin_t_ngo">@kevin_t_ngo</a>). The original design and animation are his.</sub>
</td>
<td width="33%" valign="top">
<a href="sandbox/2026-09-24-what-do-you-love/"><img src="sandbox/2026-09-24-what-do-you-love/render/what-do-you-love.gif" width="100%" alt="what-do-you-love"></a><br>
<b><a href="sandbox/2026-09-24-what-do-you-love/">what-do-you-love</a></b><br>
<sub>paper cutout · 28 s · <a href="sandbox/2026-09-24-what-do-you-love/render/what-do-you-love.mp4">mp4</a> (silent)</sub><br>
<sub>A 1:1 study of <a href="https://x.com/kevin_t_ngo/status/2102437977435893771">a paper-cutout video by Kevin Ngo</a> (<a href="https://x.com/kevin_t_ngo">@kevin_t_ngo</a>). The original design and animation are his.</sub>
</td>
</tr>
</table>

<sub>Every tile is the same 480 × 270 GIF (`engine/gif.mjs --frame 480x270`): a square film stands whole in the middle of its tile.</sub>

<details>
<summary><b>More about each film</b></summary>
<br>

- **[The First Breeze](sandbox/2026-12-12-the-first-breeze/)** follows a golden seed from a flowering cherry to the eye of a flying whale in one continuous shot. Brizna’s paws follow the slope of the meadow as the whale swims through the clouds. JavaScript draws the water and [synthesises the score](sandbox/2026-12-12-the-first-breeze/score.mjs). [Watch the film](https://illodev.github.io/drawn-by-code/sandbox/2026-12-12-the-first-breeze/render/the-first-breeze.mp4) or [compare the two latest versions](sandbox/2026-12-12-the-first-breeze/review/comparison.jpg).
- **[Still Water](sandbox/2026-12-12-still-water/)** opens on a coil of gold wire around a koi’s eye. The camera pulls back to reveal a second fish. Each scale carries its own silk stitches, so the sheen follows the bend of the fish as it swims. The two wakes meet on a chord eight seconds in, and forty petals unfold around a pearl. The [Goldwork kit](styles/goldwork/) draws the embroidery in WebGL 2. A [JavaScript score](sandbox/2026-12-12-still-water/music.mjs) gives each fish a voice on opposite sides of the stereo field.
- **[Recuerdo de Andalucía](sandbox/2026-11-19-souvenir-test/):** A memory of Andalusia told by its painted things, in the manner of tattoo flash, fruit-crate labels and holiday postcards. From a candle in the dark the camera dives ever faster, rolling on its axis, through clouds of things of the peoples who passed (Tartessos and the sea, Rome and the Goths, al-Andalus, the house and the fair), through the mouth of a guitar into Machado's lemon tree, and through seven worlds (Lorca's «Romance sonámbulo» in greens, a tenebrist still life, the dark night of St John of the Cross, a dome of muqarnas and gold, a patio at dawn, a guitar in planes, a Sacromonte forge) to the full moon. A new style: every thing is painted in code, opaque paint modelled with light, and floats loose at its own depth; nine painters worked in parallel, one per world. Score by ElevenLabs Music, a flamenco guitar as its thread.
- **[Micrograph](sandbox/2026-11-17-micrograph-test/):** One session at an electron microscope, from the largest thing to the smallest: an amoeba closes round a bacterium, one of its mitochondria goes by slice by slice, a phage lands on a bacterium and empties itself into it, virions bud from a cell and drift off on black. A new style: every scene is one grey signal seen by an instrument made of code (focus, shot noise) and tinted afterwards; three of the seven shots are matched to reference micrographs.
- **[Lightfield](sandbox/2026-11-16-lightfield-test/):** Five lights, from the sky to the bench: the Sun comes up over the edge of the Earth, the Moon covers it and the corona opens, a prism splits a white beam into its colours, red light goes through two slits one photon at a time until the hits draw the fringes, and a filament heats up and lights the title. Nothing is drawn: each scene says how much light leaves every point and a camera made of code photographs it. The first and last shots are matched to two reference stills (the last one studies the title card of «InGenius by Veritasium»); the three in between are built from the physics, with a narrator and a score.
- **[Pier Pressure](sandbox/2026-11-14-pier-pressure/):** The opening of a cartoon that never existed, in the look of a late-'90s extreme-sports TV show: four kids chase a one-eyed gull who has made off with Aunt Dot's chips, down the pier and off its end. It opens on the chase in black shapes, and nobody is seen until their name card. The characters are generated model sheets turned into drawings in code by measurement, and they move the way cel animation does: by changing drawing, on twos. Cut to the words of its own theme song, with a broadcast finish (painted fills, film weave, standard-definition softness).
- **[Runnin' Down a Dream](sandbox/2026-11-11-runnin-down-a-dream/):** A full videoclip for Tom Petty's song, played as a VHS tape on a CRT in the look of a '90s cereal commercial. The Devil is the tape's mascot and wants Tom's signature on a contract: he chases the band's car down Route 66 with a hole, a rain machine and a frozen Hell, books them into his own venue, loses a guitar duel, and rides the bonnet through Heaven to a concert on the moon. He ends up with an autograph. Twenty-six blocks animated in parallel from written briefs; every mouth follows a word-level transcription of the track.
- **[The Red Thread](sandbox/2026-11-04-red-thread/):** A river village where every greeting ties a red thread. Screens and slogans split it into two banks, the threads snap and the red drains out of the world, until a girl's red kite carries one thread back across the river and the threads weave a new bridge. Japanese ink painting on washi, every brushstroke drawn in code, the text written vertically in Japanese; score by ElevenLabs Music, effects synthesized.
- **[A Brief History of Physics](sandbox/2026-09-25-physics-history/):** Galileo's eye at the telescope pulls back to a rooftop in Padua; Jupiter becomes the apple a cat pushes onto Newton's head; its orbit winds into Faraday's coil, whose spark is the glow of Curie's radium; its ray is the light young Einstein chases into a black hole; and the cube it leaves becomes Schrödinger's box, where the cat is alive and dead in sixteen worlds until the lid lifts. One continuous chain of objects, the same cat in every scene, drawn entirely in JavaScript; score and effects generated with ElevenLabs.
- **[The pyramid that makes skies](sandbox/2026-09-26-pyramid-engraving/):** A plate of the «Description de l'Égypte» comes alive: a mark is painted on a stone, the pyramid opens into thousands of floating blocks, and the camera flies without a cut through a temple's rooms (each joined to the next by a doorway in the shot) to a seed that holds a sky of its own and leaves as a new star. 3D in WebGL, drawn in charcoal on old paper; music made with ElevenLabs.
- **[opus5-riso](sandbox/2026-09-24-opus5-riso/):** A 1:1 replica, made as a study, of <a href="https://x.com/kevin_t_ngo/status/2099477219877978289">a risograph film by Kevin Ngo</a> (<a href="https://x.com/kevin_t_ngo">@kevin_t_ngo</a>). The original design and animation are his. Four spot inks, halftone and misregistration from a simulated press, scored tile by tile against the original by the detail gate.
- **[what-do-you-love](sandbox/2026-09-24-what-do-you-love/):** A 1:1 replica, made as a study, of <a href="https://x.com/kevin_t_ngo/status/2102437977435893771">a paper-cutout video by Kevin Ngo</a> (<a href="https://x.com/kevin_t_ngo">@kevin_t_ngo</a>). The original design and animation are his. Measured drawing by drawing until the differences only show when zooming in (skill <code>replicate</code>). His video also inspired the first saas-promo.

</details>

Every experiment, with its status and main lesson, is in [`sandbox/INDEX.md`](sandbox/INDEX.md).

## Where the films go next: Postbay

<a href="https://postbay.app"><img src="site/media/postbay.jpg" width="100%" alt="Postbay: review, approve and publish your social content, with your team and your AI agents"></a>

**[Postbay](https://postbay.app)** is from the same author as this repo, and it is where a
film goes once it is rendered: an open-source, self-hosted studio to review, approve and
publish social content with your team and your AI agents.

- **Review on the exact frame:** comment on a moment or a span of a video, draw on the
  frame, compare two versions side by side.
- **Approvals bound to the exact file:** change one byte and the approval no longer counts.
- **A calendar that publishes** to nine networks, or gets everything ready for a person to
  post.
- **Made for agents, and for Claude:** it is an MCP server, and it pairs with drawn-by-code.
  When a piece comes from a project like the ones in `sandbox/`, a request for changes
  becomes the next version: the agent edits the scene, renders it again and uploads the
  result.

[postbay.app](https://postbay.app) · [the code on GitHub](https://github.com/illodev/postbay) · MIT

## Styles

Each style is a drawing kit, a template and a skill with its rules. Open a style's folder
to see its strip, files and the videos made with it.

| Style                                | Look                                                                                     | Status     |
| ------------------------------------ | ---------------------------------------------------------------------------------------- | ---------- |
| [paper-cutout](styles/paper-cutout/) | torn paper, marker, grain, handwriting, real hands                                       | approved   |
| [risograph](styles/risograph/)       | four spot inks, halftone, overprints, misregistration                                    | approved   |
| [sumi-e](styles/sumi-e/)             | Japanese ink on washi: dry brush, washes in mist, vermilion as the only colour           | approved   |
| [engraving](styles/engraving/)       | a plate of the «Description de l'Égypte» drawn in charcoal on old paper, temple reliefs  | approved   |
| [cereal-ad](styles/cereal-ad/)       | a '90s cereal spot on VHS: cel boxes, sunbursts, extruded letters, tape noise on a CRT   | approved   |
| [skate-toon](styles/skate-toon/)     | a late-'90s extreme-sports TV cartoon: cast drawn from model sheets, on twos, SD finish  | approved   |
| [70s-poster](styles/70s-poster/)     | flat acid colours, echoes, sunbursts, melting letters                                    | approved   |
| [liquid-light](styles/liquid-light/) | merging oil blobs, a 60s light show                                                      | approved   |
| [kaleidoscope](styles/kaleidoscope/) | mirror symmetry, rotation, colour cycling                                                | approved   |
| [line](styles/line/)                 | a wobbling black line on white paper                                                     | approved   |
| [clay](styles/clay/)                 | 2D plasticine: bevels, fingerprints, soft shadows                                        | in testing |
| [clay3d](styles/clay3d/)             | 3D plasticine puppets, raymarched, studio light                                          | in testing |
| [felt3d](styles/felt3d/)             | needle-felted wool puppets, raymarched, over any backdrop                                | in testing |
| [tabletop3d](styles/tabletop3d/)     | desk objects as stop motion, raymarched: chrome, rubber, paper, a shallow depth of field | in testing |
| [lightfield](styles/lightfield/)     | light photographed: radiance through a lens and film (bloom, halation, rays, grain)      | approved   |
| [micrograph](styles/micrograph/)     | false-colour micrographs: one grey signal, sharp grain on soft structures, a few inks    | approved   |
| [blueprint](styles/blueprint/)       | a cyanotype drafted line by line: elevations, sections, dimensions, lettering            | approved   |
| [souvenir](styles/souvenir/)         | painted things floating loose in depth, a camera diving ever faster: contour, airbrush   | approved   |
| [Painted Fantasy](styles/painted-fantasy/) | gouache skies, leaf-eared creatures, floating islands and windblown waterfalls | in testing |
| [goldwork](styles/goldwork/)         | silk embroidery on dark twill, wrapped gold cord and polished seed pearls                 | approved   |
| [comic](styles/comic/)               | brush-ink outlines, flat print colours on newsprint, Ben-Day dots, balloons              | in testing |
| [pixel-art](styles/pixel-art/)       | crisp pixels on a low-res grid, sprite maps, 10 fps loops                                | in testing |

To add one: the `new-style` skill, and [CONTRIBUTING.md](CONTRIBUTING.md) for the pull request.

## Getting started

Requirements: Node 20 or later, Chrome or Chromium, and ffmpeg (`sh engine/setup.sh`
installs what is missing).

```bash
npm install
node engine/new.mjs my-test --style paper-cutout --duration 5
npm run preview                                      # http://127.0.0.1:5173
node engine/review.mjs sandbox/<exp>/scene.js        # automatic review + contact sheet
node engine/render.mjs sandbox/<exp>/scene.js --size 1920   # the MP4
```

With Claude Code, just ask: _"make me a 10 s paper-cutout video for…"_. The `animate`
skill guides the process: brief → script → style test → animatic → final.

## How it works

- **A scene is a pure function of time.** `Motion.scene({ draw(g, t, env) })` paints frame
  `t` with no state carried between frames, so any frame can be rendered alone and the
  review can check determinism. Stop-motion styles change drawing every 1/12 s ("on twos").
- **The engine** (`engine/`): `player.html` runs the scene in headless Chromium,
  `render.mjs` pipes the frames to ffmpeg, and `review.mjs` critiques a render (still
  stretches, jumps, holes, speed, determinism) and makes a contact sheet. There are also:
  - `reference.mjs`: measures a reference video (colours, positions, cuts, tracking,
    side-by-side comparisons);
  - `tempo.mjs`: reads BPM and loudness;
  - `mix.mjs`: music plus effects, each aligned on the frame where you hear it;
  - `transitions.js`: transitions between styles;
  - `gif.mjs` and `strip.mjs`: the GIFs on this page and the strips in each style's folder.
- **Skills** (`.claude/skills/`) hold the process and the taste:
  - `animate` (brief to MP4) and `review` (the critique loop);
  - `engine` and `sound`;
  - `replicate` (copying a reference 1:1) and `transitions`;
  - one skill per style.

## How it learns

```
brief ─▶ scene.js ─▶ review.mjs ─▶ Claude's critique ─▶ fix  (≤3 rounds)
                                                     │
                                       user feedback ◀┘
                                                     │
      does it generalize? ─▶ style skill / animate / engine / sound / review.mjs
                                                     │
                                             commit per round
```

What the user said is kept in each experiment's `review.md` (in English: they speak
Spanish, and their feedback is translated before it is written down). A lesson that
generalizes becomes a rule in a skill: hands drawn by side and view, logos traced from the
brand's SVG, bounding volumes that must not cast shadows.

## Repository

| Path                     | What it is                                                                     |
| ------------------------ | ------------------------------------------------------------------------------ |
| `engine/`                | the engine and its tools                                                       |
| `styles/<style>/`        | a style's kit, template, strip and README                                      |
| `.claude/skills/`        | Claude's skills: process, engine, sound, one per style                         |
| `sandbox/<date>-<name>/` | one experiment per folder: brief, scene, reviews, contact sheet, latest render |
| `assets/sfx/`, `fonts/`  | sound effects and freely licensed fonts                                        |
| `CONTRIBUTING.md`        | how to add or improve a style by pull request                                  |

## Licenses

Patrick Hand, Shrikhand and Short Stack fonts under the SIL OFL 1.1 (`fonts/`). The effects in
`assets/sfx/` were generated with ElevenLabs: commercial use requires a paid plan.
A client's source files (brand copy, logo files, fonts, music) live in the experiment's
`private/` folder and are not committed, or in the client's own repo: a folder marked with a
`drawn-by-code.json` renders with this engine from outside (skill `engine`).
