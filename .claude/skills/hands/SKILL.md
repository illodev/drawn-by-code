---
name: hands
description: How to draw hands in drawn-by-code, in any style. Use it before drawing, redrawing or reviewing any hand, and whenever a character holds, grips, carries, throws, touches or points at something, or the user complains about a hand. Covers working the hand's view out from the body and the shot's camera, the reference-first workflow, handedness, the grips and what is visible from each side, proportions, one-skin drawing, and the hand check sheet that must pass before any render.
---

# Hands

Hands are where the viewer catches a fake first, and where this repo has failed most often. In
physics-history the hands took rounds 13 to 16b, many of them making things worse, for
three reasons:
- the grip was guessed instead of copied;
- the hand was mirrored (a left hand's geometry on a right arm);
- images were sent without being looked at.

In i-ran a fourth and a fifth were added:
- the hand was built from a formula instead of traced on its reference (a mitten);
- the arm it was on had no elbow (a forearm from one side, an upper arm hanging on the other).

And, once the hand was traced, three more that the user had to point out one by one:
- the thing it held was put somewhere else than in the reference (the heel of the hand
  showed under it as a lump);
- the nails were drawn facing the camera on fingers that were turning away from it;
- a finger the user disliked was «fixed» by eye instead of traced again (a club became a hook).

And in its video shop, the one that comes before all the others:
- the hand's view was taken from the reference there was instead of from the body. A boy
  stands facing a shelf with a finger on a row of tapes; the insert showed a hand in
  profile lying across the frame, because the reference to hand was a profile. «If he is
  facing the shelf, what sense does that hand make? The hand comes out of the arm and the
  arm out of the body: if he points in front of himself, the hand is perpendicular to his
  body, not horizontal. Don't force things just because you have no exact reference: every
  view has its own perspective and its own way of being drawn.» And the user could not
  even judge it: they had been sent the hand cropped, never the whole frame.

Follow this page every time a hand is on screen.

## The workflow (in this order, every time)

0. **The view first, from the body.** Before any reference: where does the character
   stand, which way do they face, where is the thing they touch, and where is the shot's
   camera? Follow the arm in the set's own measures: shoulder, elbow, wrist, fingers. That
   gives the view (from the back of the hand, from the thumb's side, from below…), where
   the forearm enters the frame and which way the fingers go on screen; write it in the
   code comment. Nothing of it is a choice, and nothing of it comes from a reference. An
   insert is the same arm as its wide shot seen from another place: a camera at the boy's
   shoulder that looks the way he does sees his forearm come up from the bottom of the
   frame, the back of his hand, and his index going INTO the picture. If the view that
   comes out is a poor one for the story, move the character or the camera in the set, in
   both shots, never the hand alone.
1. **Reference first, and of that view.** Before drawing any grip, find or ask for a
   reference of that grip seen from the side step 0 gave: a drawing or a photo, or the
   user's own hand. Write in the code comment which reference it follows. Never invent a
   grip from memory. The user's references are the best ones; ask for one as soon as a
   grip is new. **A reference of another view is not a reference for this shot**: never
   turn it, flip it or lay it across the frame to make it serve. With none of the right
   view and none to ask for, the hand is built as a body and looked at from the camera
   (step 4b), never guessed in 2D and never borrowed.
2. **Decide what is visible from the camera.** Grips hide a lot: a fist round a bar seen
   from the fingers' side shows no thumb at all. Draw only what the reference shows. A thumb
   that "should be there" drawn where it would be hidden is the typical mistake.
3. **Check handedness against a real hand in the same pose, forearm included.** For a right
   hand, with the palm facing N and the fingers pointing F, the thumb is on the side
   F × N; a left hand has it on N × F. The grip follows the forearm's direction and the
   palm's side, not the object. Write the result in a comment, for example: `right hand,
   forearm from below, palm on the far side: index at +a, thumb hidden`.
4. **Trace it, never type it by eye.** With a reference of the shot's view: enlarge it under a grid (10× or more:
   `node engine/reference.mjs grid <image> --box x,y,w,h --zoom 12 --step 5`) and read off
   its contour and every line inside it, point by point, in the reference's own pixels. Keep that as data
   (the wrist's point, the hand's length, the paint's shapes, the ink's lines, the nails)
   and carry it onto the character with a scale, a turn and a flip (`Hands.draw` in
   `sandbox/2026-12-06-i-ran/cast/hands.js`). A hand assembled from a formula (a palm typed
   by eye, fingers generated from joints and widths) came out twice as a mitten with a tube
   for a thumb; the same hand traced on a study of that grip passed at the first look.
   Adapt after tracing (how long the forearm is, how slim the fingers are in the style),
   never before. The reference itself stays out of the repo.
   **The thing held is part of the tracing.** Read its edges and its corner off the
   reference with the hand, keep them in the data (`EDGE_HOLD.corner`), and work the prop's
   place out from the hand's, never the other way round. In i-ran the study's hand holds a
   book by its lower corner: two fingers across its face, two folded under its bottom
   edge. The box was placed 25 px (of the study) lower and 10 further out: the two folded
   fingers then lay on the box's face and the heel of the hand hung under its corner («the
   palm sticks out past the box and the hand looks deformed»). No line of the hand was
   wrong; the box was.
   **A part that reads badly is traced again, larger, never reshaped by eye.** Enlarge that
   zone alone (`--zoom 16` on a box of 60 px) and read it again. The little finger read as
   a club because its inner side was missing (it was fused to the heel); slimming its tip by
   eye and adding a line under it made a hook with what looked like a fifth finger below.
   The study had the answer all along: one smooth line round the tip, up the inner side and
   on into the fold where the finger's pad meets the palm.
4b. **With no reference of that view: a hand built as a body, seen from the camera.** Not
   the 2D «formula» of step 4 (that one guesses the view as well as the shape). In i-ran's
   video shop the arm is a model in the set's metres (`sandbox/2026-12-06-i-ran/cast/hand3.js`):
   it hangs from the figure's shoulder (the figure draws its upper arm on the same elbow),
   every digit has its three bones and its knuckle, the pose is joint angles, and the
   drawing is what the shot's camera sees: the outline, a line wherever one part passes in
   front of another or two digits touch, the knuckles, the nails where the back of a
   fingertip shows, one shade tone. What it took for it not to be a mitten: digits never
   melt into each other (only into the hand, and little); the folded fingers go under the
   hand without passing through what the index touches; things the hand goes behind are
   given to it as solids, and where such a thing is merely BEHIND a finger the finger still
   gets its outline. Judge it first on a model sheet (the hand held still: back, palm and
   thumb's side, every pose), then in the shot. The same model serves the wide shot and
   its insert, which is why they agree.
   The same model drew a clerk's two hands across a counter (a fist round a date stamp, a
   card held down and slid, a bag held open and pushed) and the user called them «the best
   I have seen». Three things the arm round them needed, all from the user's notes or
   caught before the render:
   - **One round elbow.** An upper arm and a forearm that are two solids meeting at an
     angle show their seam as a facet («the elbow looks joined by a polygon»). Blend them
     into one surface over the joint (a smooth union, the elbow's point a soft bump),
     inked as one contour.
   - **The forearm's shade is one simple shape.** A modelled forearm has small bumps, and
     a terminator read off its normals follows every one of them: a wavy line of shade.
     Smooth the light along the forearm only (over about 3 cm of skin; 1.5 was not
     enough), never on the hand, whose shapes are the drawing.
   - **A hand lying flat on something has its thumb on that surface.** An open, relaxed
     pose hangs the thumb a hand's depth under the palm, so seen from above it vanishes
     and the hand has four digits. Give it a flat pose (the thumb out to the side at the
     palm's height) whenever the palm rests on or pushes a surface.
5. **Draw the arm the hand is on.** Follow it from the shoulder: sleeve, upper arm, elbow,
   forearm, wrist. The upper arm's axis and the forearm's axis meet at one point, the
   elbow, and each keeps its length (the forearm about 1.4 hands, the upper arm about 1.7;
   shorter only when it points at the camera). With the elbow out of frame the forearm
   still aims at it and crosses in front of the upper arm on its way there. A forearm that
   entered from the side while the upper arm hung straight down was, in the user's words,
   «an arm literally broken».
6. **Draw it on a hand check sheet** (see below) at full size, on its real prop, from the
   scene's camera, before putting it in the scene. **The sheet shows the whole frame of
   each shot the hand is in**, the wide one as well as the insert, and crops only beside
   them: a hand cropped from its shot cannot be judged («since you don't let me see the
   whole scene, it is impossible for me to know the context»).
7. **Look at the sheet as a critic** before sending it (see «Looking»). Then show it to the
   user as an image. **No render until the user approves the hands in an image.**
8. **Change only what the user flags.** If they say the thumb is on the wrong side, move
   the thumb and nothing else. Never redesign a grip they already approved.
   **A note that a pose fails asks for that pose fixed, not for an easier one.**
   - In i-ran, #05 had Riku's left hand in his pocket. The user said «the hand goes into no
     pocket», and the lead had the arm hang loose instead.
   - The user's answer: «the arm looks as if it had gone to sleep, instead of having the
     hand in the pocket (but done well)».
   - Fix the failing part (here the pocket, seen from behind) and keep the action. Swap
     the pose only when the user asks for that.

## What each common grip shows

| Grip | Seen from | Visible | Hidden |
|---|---|---|---|
| Fist round a bar (power grip), fingers towards the camera | the fingers' side | four fingers wrapping the near face, pressed together, their backs to us; a crease per joint; lines between the fingers; tips curling over the far edge; below the bar, the hand's edge down to the wrist | the thumb, on the far side of the bar |
| Fist round a bar, the back of the hand towards the camera | the back of the hand | knuckles' row near one edge, the fingers going over that edge and away, tendons | the fingertips; the thumb except its root at the heel |
| Hand reaching over a bar from the far side | across the bar | fingertips curling over the top and down the near face, with nails | the palm, the thumb, the wrist |
| A figure in profile facing right holding something up with its right hand (camera on its right) | the little finger's side | the hand's edge from the wrist to the knuckle in profile; the little finger nearest, wrapping the object's front; the others stepped behind | the thumb, on the far side of the hand |
| Holding a round object (an apple) | the side | the fingers cupping under it, the thumb on top or on the near side, and more hand than object: a hand is about 2.3 times as long as an apple | the palm behind the object |
| Pinch (small object) | the side | the thumb and index tips meeting, the other fingers curled loosely | the palm |
| Open hand, relaxed | any | fingers slightly curled, the middle the longest, the thumb lower and turned | nothing |
| Holding a flat thing (a book, a box, a magazine, a phone) by its lower corner to read it | in front of the holder | the index (on top, lifted a little) and the middle finger lying across the thing's far face with their backs to us, nails at their tips; the ring and little fingers folded under the thing's bottom edge, the little finger in front of the ring finger's tip; the knuckles' row beside the thing's side edge; under the folded fingers the heel of the hand down to the wrist | the thumb, on the face the holder reads; the thing's corner, behind the ring finger |

In a power grip the thumb always closes the grip from the opposite side to the fingers.
It never lies along the bar or on top of the fingers' side.

Whoever reads a thing holds it with the thumb on the face they read, so a camera in front
of them sees fingers, not a thumb. Choose the view where fingers show: a grip seen with
only the thumb on the near face and every finger hidden behind the thing leaves a lump with
one tube on it, however well it is drawn.

## Proportions (adult, world units ≈ 1.35 mm)

- Palm: 62 wide and 70 from the wrist crease to the knuckles.
- Fingers, as proximal/middle/distal phalanges:
  - index 30/20/16;
  - middle 33/22/17 (the longest finger);
  - ring 31/21/16;
  - little 24/16/14 (it ends at the ring finger's last joint).
- Finger widths: 13 to 16.5.
- Thumb: 20 wide, phalanges 24 and 21, its root at the heel of the palm.
- A woman's hand is smaller: about 0.85 of these sizes (and slimmer fingers).
- The whole hand is about the face's height, from chin to hairline. A hand smaller than
  the object it holds is almost always wrong.

## Drawing

- **One skin.** Every piece of a hand (palm, fingers, thumb, web) is knocked out and inked
  as one union: trace every outline with the same winding, or overlaps punch holes. Shade
  the hand through one clip.
- **One colour for every visible piece.** The thumb, the fingers and the back of the hand are inked with the same skin spec; a darker spec is only for a piece that is really in shadow (behind the object, turned away), never for the thumb by default.
- **In a line style the contour is the drawing** (cel-anime, line, comic). «One skin» and
  «no border» then mean one contour round the whole hand and none round each piece: lay the
  paint first, every piece in the same flat tone with no ink, and the ink afterwards as the
  reference's own lines (the outer contour and the few lines inside it), each a stroke of
  its own.
- **No lines across the hand.** The only lines allowed are:
  - the lines between fingers pressed together;
  - one short curved crease per joint, on the finger's middle;
  - a faint outer edge where the hand meets a similar tone.

  Never outline each piece, and never draw a line along the knuckles' row or a vein that
  reads as a border.
- **Form by shade.** Each finger is round: shade at its sides, light down its middle. The
  parts turning away from the light go darker. Knuckles are light bumps, not rings.
- **Nails** only where the reference shows the back of a fingertip. A nail is the
  fingertip's own shape set in a little: a tongue from a round base to the finger's end,
  about 0.7 of the finger's width and one and a half times as long as wide, with a thin rim
  of finger round it. Build it from the fingertip's end point and direction, never as an
  oval placed by eye: a small oval set back from the tip reads as a sticker.
- **A nail turns with its finger.** It is seen in the same perspective as the fingertip it
  is on. Fingers lying on a thing curve, so the backs of their tips face a little away from
  the camera, each one more than the last: the nail is as wide as the part of the back we
  see and lies against the side the back is turned to, where the finger's own contour is
  its edge (cut it with the finger's paint shape and lay it under the ink); the pad shows
  as the rim on the other side. A folded finger shows its nail side on, as a sliver, or not
  at all. Four full nails facing the camera on four curved fingers were, for the user,
  «nails looking at the camera when the fingers should be seen in perspective».
- **A folded finger is one smooth outline**: along its top to the joint, down the folded
  part, round the tip, up the inner side and on into the fold of the palm. No corner on the
  inner side (a hook), no second line running under the finger (the eye counts bands: it
  reads as one finger too many), and never no inner side at all (a club on the heel). Its
  folded part is as wide as its neighbour's and tapers to the tip.
- **Fingertips are soft rounds.** Not a blunt stub (a finger tapers a little towards its
  tip), not a point, not a hook. A small line study drawn with long nails gives all three
  when it is traced: take the grip from the study and the fingertips and nails from frames
  of the style being drawn, enlarged under the grid.
- **Cuffs sit on the wrist, outside the hand.** A cuff drawn inside the palm or the fingers
  means the wrist point is wrong: fix the point, don't paint over it.
- **In 3D scenes** draw the hand in the prop's projected frame (the affine map of the
  prop's surface at the grip), so it stays on the prop at every camera. Keep the arm's IK
  target on the hand's wrist point.
- **A fingertip pressing a small key** («the finger doesn't press the button», i-ran #09) needs three things:
  - **The finger's lowest surface on the key's top.** That means the centre of the round end, raised by its radius. The pad's point sits inside the flesh, and putting it on the key sank the end 4 mm into the object.
  - **Aim where the key shows.** From a camera level with the object's top, the key's middle projects over its receding side. Aim at the key's front part, so its face, with its sign, shows under the fingertip and is seen to go down.
  - **Clip the hand by the casing's outline.** Whatever of the finger is lower than the casing's top is behind its face. Leave the key out of the clip: the key stays in front of the finger.
  - **Check at 4×** on the hover frame and the press frame side by side.

## The hand check sheet

Every experiment with hands has a dev scene `dev/handcheck/scene.js` (see
`sandbox/2026-09-25-physics-history/dev/handcheck/`). It draws each hand at full size on its
real prop, from the camera the scene uses. Render one still from it, crop each hand at full
resolution side by side, and save the result as `dev/handcheck/hands.png`. Then:

- Crop every hand in its scene too, at the frames where it acts (grab, hold, release),
  in a sheet of crops at 2 to 3× zoom.
- Put the reference beside the hand when there is one. A reference that is somebody else's
  drawing or footage is shown to the user in a copy kept outside the repo; the committed
  `hands.png` holds our drawing only.
- Show the hand twice: in the shot's own framing (is the arm whole, is the hand the size of
  the face) and at three times that size (the drawing itself).

## Looking

Before sending a hand image, answer these questions in writing (to yourself). If any
answer is no, fix it first.

1. Does it match the reference piece by piece: which fingers show, where the thumb is,
   which way the tips go? And is the thing held where the reference has it: the same
   fingers on its face, the same ones past its edges, nothing of the palm showing where
   the reference shows none?
2. Is it the right hand (or the left), as the handedness check says?
3. Is every visible digit whole? Nothing amputated, no stubs, no blobs. Crop the
   fingertips at 6×: each a soft round, each nail a tongue that reaches the tip and is
   turned as its finger is. Count the bands between the lines: as many as fingers.
4. Is it one skin, with no holes, no seams, no lines across it and **no border round it**? Check it in the code, not only in the image: a hand function must not stroke the outline of its palm or back (a `line(...)` over the shape's own points). A border keeps coming back when a hand is copied from an older one. (In a line style: one contour round the whole hand, none round a piece.)
5. Are the proportions right: the thumb against the fingers, the hand against the face
   and against the object?
6. Would someone who has never seen the code say «a hand holding X» at first glance?
7. Is the arm whole? Follow it from the shoulder to the wrist: one elbow, where the two
   axes meet, and nothing entering the frame from a side the body is not on.

Report honestly what still reads badly, and never call a hand fine because it is better
than the last one.
