# Automatic review · sandbox/2026-12-06-i-ran/dev/clean/scene.js (round 35, the whole film)

960×720 px · 24 fps · 304.50 s · 7308 frames, rendered in six parts and joined; 48–81 s
rendered again after the walk went on ones, and spliced in.

`engine/review.mjs` paints every frame of the film in one browser (about two hours for this
film) and was not run; what follows is measured on the render itself with `dev/scan.py`
(every frame, 160×120 grey: flat frames, and flashes of one to four frames) and
`dev/clocks.py` (every pair of consecutive frames, 16-px blocks: stretches where one part of
the picture changes on the frames another part holds).

## Warnings

- **Leader (no shot)** at 268.54–270.17 s («He laughs»: not drawn) and 280.08–285.00 s («The
  greengrocer»: held back until its hand sheet is approved).
- The shot list names «Headphones on» and «PLAY» twice (36.50–40.29 / 36.50–40.30 s and
  40.29–41.92 / 40.30–41.92 s): two segments declare them; the frames are drawn once.

## Flat frames

- 0.00–0.50 s (the opening's fade in), 270.62–271.29 s («White»), and the two leaders.

## Flashes

- None.

## Two clocks (`dev/clocks.py`)

Round 34's render had two stretches where the ground moved on the frames the runner's
drawing held (176.29–178.54 and 178.71–181.21 s). This render has none there. The seven
stretches it does flag were looked at on consecutive frames, and none is a figure slipping
on what it stands on:

| Stretch | Shot | What changes on the held frames |
|---|---|---|
| 58.42–59.58 s (three) | «His face» | a blurred street sliding on ones behind a close-up that nods on twos; nothing touches |
| 114.29–115.21 s | «The rings» | the push into her eye on ones, over rings on twos |
| 234.46–235.50 s | «Off the ground» | motes of light on ones (4 % of the picture) over a figure and ground that hold together (shift 0.0 px) |
| 252.08–252.92 s | «The walkman slips» | the same motes; figure and town move on the same frames |
| 255.33–258.83 s | «Through the aurora» | the rings of light under their feet on ones; the clouds hold with the pair |

## Speed

Render: 0.5–1.9 s a frame at 960 px with three parts in parallel on four cores; 204–255 s
is the slowest part (about 55 minutes on its own).
