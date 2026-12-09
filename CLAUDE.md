# drawn-by-code

Sandbox for generating animations and videos **with code** and Claude, so that every test
improves the skills that generate them. The repo (code, comments, docs, skills, commit
messages) and the site are in English; conversation with the user may be in Spanish.
On-screen text inside videos is creative content and stays in whatever language the video
needs.

**What the user says goes into the repo in English, corrected.** They write in Spanish,
fast, sometimes with typos: whenever their words are written down (a quote in `review.md`
or a brief, a lesson in a skill, a code comment, a commit message, the site's notes),
translate them faithfully into correct English, keeping the meaning, the tone and every
concrete detail, and fixing spelling and hurried phrasing. Never commit the raw Spanish,
and never mark a translated quote as «verbatim».

## Map

| Path | What it is |
|---|---|
| `.claude/skills/animate/` | **Start here** for any video: the process from brief to MP4 |
| `.claude/skills/engine/` | Scene contract, determinism, commands |
| `.claude/skills/review/` | Automatic critique + feedback loop, and how lessons are distilled |
| `.claude/skills/sound/` | Music, sound effects, mixing |
| `.claude/skills/style-*/` | One skill per visual style |
| `.claude/skills/new-style/` | How to add a style |
| `.claude/skills/hands/` | Hands: the view first (from the body and the shot's camera, never from a reference of another view), a reference of that view traced, the whole arm, handedness, grips, one skin, the hand check in the whole frame before any render |
| `.claude/skills/transitions/` | Transitions between shots and between styles (`engine/transitions.js`) |
| `.claude/skills/replicate/` | Copying a reference video 1:1: measure, per-drawing tables, element by element, parallel agents |
| `engine/` | Engine: `player.html`, `core.js`, `render.mjs`, `review.mjs`, `reference.mjs`, `tempo.mjs`, `new.mjs`, `mix.mjs`, `strip.mjs`, `gif.mjs`, `detail.mjs`, `serve.mjs`, `trace.py` (a character traced out of a target still) |
| `styles/<style>/` | Drawing kit, `template.js`, `README.md` and `strip.jpg` for each style |
| `site/` | The showcase site (GitHub Pages): a featured film, the programme, a grid of style stills (pressing one runs its template live through `site/embed.html`, one at a time), notes; `node site/build.mjs` → `_site/`, deployed by `.github/workflows/pages.yml`. A new style adds one line to `STYLES` in `site/site.js` and a still `site/media/styles/<style>.jpg` (640×480, a frame of its template); a film adds one line and its poster `site/media/<id>.jpg`. Nothing on the page may run a scene on load |
| `sandbox/` | One experiment per folder (`YYYY-MM-DD-name/`), indexed in `INDEX.md` |
| `assets/sfx/`, `fonts/` | Freely licensed sound effects and fonts |

## Commands

```bash
sh engine/setup.sh                                  # dependencies + ffmpeg (the hook does it)
node engine/new.mjs <name> --style paper-cutout --aspect 16:9 --duration 6
npm run preview                                     # http://127.0.0.1:5173
node engine/review.mjs sandbox/<exp>/scene.js       # automatic review + contact sheet
node engine/render.mjs sandbox/<exp>/scene.js --at 1,2.5   # stills
node engine/render.mjs sandbox/<exp>/scene.js --size 1920  # MP4
node engine/reference.mjs compare sandbox/<exp>/scene.js ref.mp4 --times 2,4 --crop 0.3,0.2,0.4,0.4
node engine/detail.mjs sandbox/<exp>/scene.js ref.mp4 --every 1   # the detail gate (must PASS)
node engine/reference.mjs grid ref.png --box 426,544,80,90 --zoom 12   # a reference under a measuring grid
python3 engine/trace.py ref.png sandbox/<exp>/cast/cels/<name>.js --name <name> --eye eyeL:557,446,27,45   # a still's character as a cel
python3 engine/trace.py @sandbox/<exp>/cast/cels/<name>.args   # the same, from the recipe kept beside the drawing
```

## The loop (mandatory)

1. Never sign off on an animation without rendering it and **looking** at frames (Read on
   `review/sheet.jpg` and `out/stills/*.png`).
2. After every render: skill **review** (automatic critique, up to 3 rounds) before
   showing it to the user.
3. With the user's feedback: fix and **distill** whatever generalizes into the relevant
   skill (style, animate, engine, sound) or fix the engine.
4. One commit per round: `review(<experiment>): round N · <lesson>`, experiment and skills
   together.

## The detail bar

**Nothing is shown to the user until it passes the detail gate.** With a reference:
`node engine/detail.mjs <scene.js> <reference.mp4> --every 1` must say PASS (it is
calibrated on the replica the user approved; it catches missing texture/noise, wrong
colours and missing pieces zone by zone). Without a reference: crop every element at full
resolution against the style's «Detail» checklist. An agent whose report lists things
«still off» has not finished: fix them before merging, never pass them on to the user.
The user should never have to point out an evident detail. Hands follow the skill **hands**: the view worked out from the body and the camera, a reference of that view for every grip, a hand check image (whole frames) the user approves, then the render.

Detail is the job, not a polish step. Every element is its own set of pieces with organic
shapes, textures that say what it is made of and real hands; crop it at full resolution
before calling it done (style skill → «Detail»). Positions, sizes, colours and timing come
from measurements (`engine/reference.mjs`, skill **replicate**), never from guesses.

## Conventions

- Deterministic scenes: no `Math.random`, `Date` or state carried between frames.
- Committed: code, `brief.md`, `review.md`, `review/sheet.jpg`, `review/auto.md`, `audio.json`,
  and the latest render in `render/<name>.mp4` (re-encoded `-crf 26`, one file per
  experiment, overwritten each round) with its `render/strip.jpg` (`engine/strip.mjs`) and
  `render/<name>.gif` (`engine/gif.mjs`), which the README's gallery shows. Not committed: `out/` (full-quality MP4s, frames),
  `.wav`, keys, and third-party footage or audio (a reference video, a comparison with its
  frames, a render carrying the reference's soundtrack: commit it with `-an`).
- Code, comments, docs and the site in English, the user's quoted feedback included (see the
  top of this file).
- Paid services (ElevenLabs images, music, voices, transcription; anything that spends the
  user's credits) are used only after the user says so in the current conversation. A
  connector being attached, or an earlier experiment having used it, is not permission:
  say what you would generate and what it costs, and wait.
- If you change `engine/`, run `review.mjs` on `styles/*/template.js` and on the latest
  experiment to check nothing broke.
