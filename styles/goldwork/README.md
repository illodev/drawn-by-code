# Goldwork

![Still Water, from a glass eye to a pair of silk koi](strip.jpg)

Silk embroidery in motion. Each patch has a root, a tip and its own direction of stitch.
A moving light picks out the twist of the silk, the wire wound around a cord and the
small catches on polished seed pearls. The whole drawing is one WebGL 2 batch, composited
into the engine's canvas. No textures, fonts or external assets are loaded.

**Status** · In testing · [Drawing guide](../../.claude/skills/style-goldwork/SKILL.md)

## Start a scene

```bash
node engine/new.mjs my-test --style goldwork --duration 4
npm run preview
```

The [template](template.js) is a four-second loop. It opens a forty-petal lotus and
sweeps the light across an inscription made of individual lengths of wire.

| File | Contents |
|---|---|
| [goldwork.js](goldwork.js) | The loom, silk patches, wrapped cords, beads, shadows, colour and path helpers |
| [lotus.js](lotus.js) | Petals, leaves, a jewelled halo and the four whorls of a flower |

## A single stitch field

Load `styles/goldwork/goldwork.js` in `uses` and return `Goldwork.loom(env)` from setup.
This draws a leaf at the centre of the frame. The same two edges that define the silk
carry the wire when the tip bends.

```js
draw(g, t, { state: b }) {
    const leaf = (u, v) => [
        440 * (v - .5),
        90 * (2*u - 1) * Math.sin(Math.PI * v) + 52 * v*v * Math.sin(2*t),
    ];
    b.begin({ light: .4 * t });
    b.patch(leaf, [30, 147, 145], { threads: 56, length: 440, along: 32 });
    for (const edge of [0, 1]) b.cord(v => leaf(edge, v), 4, Goldwork.gold);
    b.bead(...leaf(.5, 0), 9, Goldwork.straw);
    b.print(g);
}
```

## Made with it

[Still Water](../../sandbox/2026-12-12-still-water/) · 16 seconds with an original
synthesised score. Two koi draw a pair of gold threads around a pearl. After the twelfth
beat their wakes meet and a lotus opens.

[Watch the MP4](../../sandbox/2026-12-12-still-water/render/still-water.mp4)
· [See the loop](../../sandbox/2026-12-12-still-water/render/still-water.gif)
· [Read the review](../../sandbox/2026-12-12-still-water/review.md)
