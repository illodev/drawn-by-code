---
name: style-painted-fantasy
description: Painted Fantasy (in testing). Use for gouache skies, airborne islands, animated animal cels and windblown meadows in Canvas 2D, or when editing styles/painted-fantasy/.
---

# Painted Fantasy

Study [The First Breeze](../../../sandbox/2026-12-12-the-first-breeze/review.md) and its full-resolution crops. The [kit](../../../styles/painted-fantasy/README.md) lists the drawing functions and their arguments.

## Compose a shot

1. Start with `node engine/new.mjs spring --style painted-fantasy`. Retain the template’s script order. Choose one moving subject and one object that guides its gaze.
2. Work in a 1600 × 900 stage. Layer the sky, distant rocks, hills, back meadow, creature, front blades and floating seed. The frame helper adds grain once. Keep the action inside the centre crop when changing aspect ratio.
3. Grade the sky from deep blue `#17599c` to `#469fd0`. Use warm cream `#fff3cb` for direct light, blue-green `#153643` under foliage and brown `#4c322b` on warm fur. Reserve the brightest gold for the seed.
4. Group short asymmetric dabs by light and by leaf mass. Leave openings into the sky. Draw tree forks as tapered contours and turn the grain around the joint. Check the texture at the closest camera distance.
5. Give every static plate a unique key and every island a stable numeric ID. Keep water, blinking, reaching and wind outside cached paintings. Use the supplied time and seeded randomness so scrubbing reproduces the same frame.
6. Anchor the paws to the slope. Move the eyes before the head and let the ears settle after it. Change the bend of a blade without moving its root. Delay wind along the field.
7. For a reveal, carry the same moving object over the edge of the foreground. Preserve its screen velocity as the camera changes scale.

## Review

- Run `node engine/review.mjs styles/painted-fantasy/template.js --every 0.5` and review any film that uses a changed helper.
- Inspect an open eye, a blink, the nearest approach of the seed and all planted paws. Check the outer silhouette against the sky and the meadow.
- Compare consecutive frames of a waterfall. Foam should accelerate from the lip, stretch and drift. Carry the stream behind foreground terrain or past the frame boundary.
- Compare a wide shot with the closest pass. Filter distant highlights and keep grain fixed so the landscape stays quiet during a pan.
