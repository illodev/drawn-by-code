# Early CG

![Early CG](strip.jpg)

Computer animation as it left a mid-'80s graphics workstation: real triangle meshes with
their facets on show, flat shading that turns Gouraud and then chrome, wireframe, chiselled
polygon lettering and a light composite-video finish.

**Status:** in testing · **Skill:** [`style-early-cg`](../../.claude/skills/style-early-cg/SKILL.md) (the rules and the checklist that keep every video in the style consistent)

## Start a video in this style

```bash
node engine/new.mjs my-test --style early-cg --duration 4
npm run preview    # http://127.0.0.1:5173
```

## Files

| File | What it gives |
|---|---|
| `template.js` | a solid that affords more sides on every second, from a box to a chrome ball |
| `early-cg.js` | `EarlyCG`: the triangle soup and its solids, vector lines, the alphabet, the renderer (z-buffer, flat and Gouraud light, planar shadow, true reflections, video finish) and a two-bone elbow |
