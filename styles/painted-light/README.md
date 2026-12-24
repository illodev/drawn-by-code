# Painted Light

![Painted Light](strip.jpg)

Hand-drawn animation lit after the drawing. Every form is one flat tone; the light is only a
narrow band along the edge that faces the lamp, plus a few shadow masses drawn by hand, and
where they meet the paint breaks into sprayed grain. One saturated hue per picture (a blue
night, an amber room), a near-black frame in the foreground, and warmth only where there is a
lamp to give it. For stories with characters, winter and Christmas tales, night scenes with
lanterns and lit windows.

**Status:** style approved, first film in review · **Skill:** [`style-painted-light`](../../.claude/skills/style-painted-light/SKILL.md) (the rules and the checklist that keep every video in the style consistent)

## Start a video in this style

```bash
node engine/new.mjs my-test --style painted-light --duration 4
npm run preview    # http://127.0.0.1:5173
node engine/render.mjs sandbox/<exp>/scene.js --size 1920
```

`template.js` is the minimal scene `new.mjs` copies.

## Files

| File | What it gives |
|---|---|
| `template.js` | a lantern in a winter wood catches, nearly dies and takes, and the robin on top of it feels the warmth from below |
| `paint.js` | `PaintedLight`: `form` (a flat outline with its layers: `edge` bands, drawn `mass`es, gradients, spray, grain, a `fade` into what is under it), `line` (swells and thins), `glow`, `spray`, `dot`, `ell`, `mix` |

## Made with it

| Video | What it is |
|---|---|
| [the-last-train](../../sandbox/2026-12-24-the-last-train/) | «El último tren»: on Christmas Eve the keeper of a level crossing waits for a train that does not come, and a village walks out into the snow with its lanterns. 75 s, no dialogue, its score and sounds made with code. Its `figure.js`, `cast/` and `set/` are the library of the style |
