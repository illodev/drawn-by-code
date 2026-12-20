---
name: style-soma
description: Use SOMA for anatomical models with separable parts, cut planes and camera moves across scales in styles/soma/.
---

# Style · SOMA

[Brief](../../../sandbox/2026-12-19-soma/brief.md) · [Kit](../../../styles/soma/) · [Sources](../../../styles/soma/README.md)

1. Establish the registered anatomy in a fixed view. Compare the silhouette, the major vessels and the interior at a shallow and a deep cut. Preserve the source attribution.
2. Start from template.js. Allocate the model once in async setup at physical canvas resolution. Pass time in seconds and composite into the logical drawing area. Keep the transport independent of frame order.
3. Animate the same structures through a whole beat before separating them. Widen the shot as split approaches 1. Return to the assembled model before advancing the plane.
4. Choose a visible landmark to connect two scales. State when the other side of a transition is an independent scene. Avoid presenting a designed path as a measured physiological event.
5. Check full-size stills, the contact sheet and a direct seek into each shot. Review the title and credit at playback size. Keep invented anatomy and motion identified in the brief.

The first study uses a heart-specific material map and deformation. For a different organ replace those mappings along with the mesh. Keep the camera, shader infrastructure and timing conventions where useful.
