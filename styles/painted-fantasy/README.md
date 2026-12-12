# Painted Fantasy

![Six frames from The First Breeze](strip.jpg)

In [The First Breeze](../../sandbox/2026-12-12-the-first-breeze/), the camera follows a golden seed from a meadow to a whale’s eye. Soft gouache landscapes give way to sharp, animated silhouettes. The same drawing functions power this style’s four-second [template](template.js).

[Watch the short](https://illodev.github.io/drawn-by-code/sandbox/2026-12-12-the-first-breeze/render/the-first-breeze.mp4) · [Study the movement](../../sandbox/2026-12-12-the-first-breeze/review.md) · [Drawing guide](../../.claude/skills/style-painted-fantasy/SKILL.md)

## Start a scene

From the repository root, with the engine dependencies installed, run

```sh
node engine/new.mjs spring --style painted-fantasy --aspect 16:9 --duration 4
node engine/review.mjs styles/painted-fantasy/template.js --every 0.5
npm run preview
```

Open [the template](http://127.0.0.1:5173/engine/player.html?scene=styles/painted-fantasy/template.js) or select the generated scene. The template runs without audio or external art. It loads these files in order through `uses`.

| Module | What to change |
| --- | --- |
| [paint.js](paint.js) | `Gouache` supplies seeded noise, pigment, gradients, brush marks and cached plates. |
| [water.js](water.js) | `Water.cascade(g,x,y,w,t,id,drift)` starts at the lip with half-width `w`. The ID fixes the stream’s irregularities. |
| [valley.js](valley.js) | `Valley.rock(g,id,x,y,scale,mist,t)` places an island with moving water. Give each distinct rock its own ID. |
| [pip.js](pip.js) | `Pip.animal(g,x,y,scale,t,pose)` anchors the creature at its paws. `Pip.seed(g,x,y,scale,t,tilt)` draws the seed and motes. |
| [kit.js](kit.js) | `PaintedFantasy.frame(g,env,paint)` fits and crops a 1600 × 900 stage. Use `sky`, `ground` and two passes of `meadow` inside the callback. |

Time is in seconds and angles are in radians. To change the action, edit the seed’s path in the generated scene and drive the head tilt and reach with the same phase. For a vertical crop, check the positions of both the seed and the muzzle. The longer film uses its own moving camera, clouds, ridge, cherry and whale.
