# Automatic review · sandbox/2026-12-06-i-ran/dev/clean/scene.js (round 34, the whole film)

960×720 px · 24 fps · 304.50 s · 7308 frames, rendered in six parts and joined.

`engine/review.mjs` paints every frame of the film in one browser (about two hours for this
film) and was stopped; what follows is measured on the render itself with
`dev/scan.py` (every frame, 160×120 grey: flat frames, and flashes of one to four frames).

## Warnings

- **Leader (no shot)** at 268.54–270.17 s («He laughs»: not drawn) and 280.08–285.00 s («The
  greengrocer»: held back until its hand sheet is approved).
- The shot list names «Headphones on» and «PLAY» twice (36.50–40.29 / 36.50–40.30 s and
  40.29–41.92 / 40.30–41.92 s): two segments declare them; the frames are drawn once.

## Flat frames

- 0.00–0.54 s (the opening's fade in), 270.67–271.21 s («White»), and the two leaders.

## Flashes

- None in the committed render.
- The first pass had one: 120.96 s, four frames («Out»: a runner projected through the
  camera's eye). Fixed in `segments/chorus1.js` and re-rendered.

## Speed

Render: 0.5–1.9 s a frame at 960 px with three parts in parallel on four cores (791 s for
0–51 s, 2348 s for 204–255 s); the whole film in about 65 minutes.

## Contact sheet

One frame from the middle of every shot.

![sheet](sheet-1.jpg)
![sheet](sheet-2.jpg)
