# Review · the-last-train

## What the user asked for

- «Let's plan a new video. Perhaps with a Christmas look. Let's see what ideas and what styles you propose.»
- «In principle I don't want easy styles, nor an experimental style of the risograph kind, nor anything crazy like maps, or a pencil or line-drawing style, or the things that usually get suggested to me. I want drawing, that is, well-made drawing styles. Nothing abstract; well, it can be abstract, but good styles.»
- On the four boards: «The one I like most artistically is the last train: the drawings are so cool, both the art of the sets and the drawing style of the characters, which is really peculiar.»

## Round 1 · the test shot (before showing it)

What the automatic review says is in `review/auto.md` (no warnings). What was wrong and got fixed by looking at frames and at crops at full resolution:

| Seen | Fixed |
|---|---|
| Arms like tubes, a doll's cone for a coat | An elbow with a corner and creases that fan out of it; a belt; the skirt thrown back by the wind into a point |
| The nose stuck on the face like a separate object | Its root is faded into the brow; only its lower half has an edge |
| A second mitten under the mouth read as a clown's nose | The far arm hugs the coat shut at the belt instead |
| Distant trunks lighter than the air behind them: a curtain, not a wood | Trunks darker than the fog, their feet dissolved in it |
| Firs like stacked cupcakes | One long cone with hollow flanks and sharp drooping corners |
| Mounds of snow with cut edges, like boats | They melt into the ground at their sides and bottom, and cast no shadow |
| Fire turned pink where it was brightest | Half of the tone curve works per channel: red, amber, cream |
| A blue stain on the snow | It was the lamp's own shadow: a lamp's body no longer blocks its light |

Hands: mittens. The near one is a right hand holding a lamp's wire from above, seen from the little finger's side (thumb hidden); the far one is a closed left hand on the coat. To be judged by the user on the still.

**Verdict of the user:** «It still has a long way to go before it looks like the style.»

## Round 2 · the shot redrawn from nothing

Instead of polishing, the shot was held against the reference stills and measured. The distance was in the method, not in the finish:

| Against the reference | Round 1 | Round 2 |
|---|---|---|
| Light | Every form inflated into a balloon (normals, a lighting pass) | One flat tone per form; the modelling lives in a narrow band at the edge (crisp rim, soft saturated core) plus shadow masses drawn by hand |
| Drawing | A doll of tubes in flat profile, 4 heads tall | Three quarters, a line of action from the feet to the lamp, elbows that break, straight against curve; judged first as pure line, then flat, then lit (`dev/keeper/sheet.jpg`) |
| Face | Shaded like a ball | Planes: the cap's shade on the brow, the nose's shade on the cheek, white eyes with heavy lids, one mass of lamplight |
| Value and colour (median light, saturation) | 0.42 and 0.46; the reference has 0.35 and 0.71 | 0.33 and 0.68; one blue, and warm only where a lamp is |
| Picture | Everything side by side, equally lit, pale fog | Black frame in front, light behind, shadows fanning towards us from the train's lamp |
| Train | Clean 3D meshes | Drawn: a boiler too tall, a chimney too big for it, snow and icicles, passengers behind the glass |

Seen on the assembled frame and fixed: trunks right behind the lamp; a pedestal of snow under the boots (now they are cut by the ground's own snow); coarse grain on the figure; a flake on her nose; a window's glow falling on a tree in front of it; a face milky under the lamp's halo.

Automatic review: no warnings. Hands: the near mitten closes the lapel (right hand, its back to us); the far one is a left fist hooked under the bail, its thumb towards us. To be judged by the user.

**Verdict of the user:** «Infinitely better. In fact it looks quite like it. I was not that confident that we could match it, but yes. Small details are still missing [...] but the setting is spot on.» Style approved, with four details to fix: the face, the hands «a little better integrated» with thumbs «more naturalistic», the arm without «such a cut at the elbow», and the nose, whose «upper part is see-through».

## Round 3 · the keeper's details

| Flagged | Cause | Fix |
|---|---|---|
| The nose is see-through at the top | Its root fades out to melt into the brow, and the far eye was painted under it | The far eye and its lid are cut along the bridge, so the fade only ever shows skin; the bridge is slimmer and no longer halves the pupil |
| Thumbs | A separate piece laid on the hand | One mitten: the thumb grows out of a wide gusset at the heel, its root melts into the wool, only its far side has an edge and throws a shade (reference: photographs of worn knitted mittens; a raised fist seen from the palm) |
| Hands not integrated | Cuffs with straight ends, no wrist, nothing really gripped | Ribbed wrist coming out of a round cuff; the near hand pinches the edge of the lapel, which gathers between thumb and finger; its shade falls on the coat |
| The elbows | Two corners in the outline | Both bend in a curve, the light turns with the cloth, folds gather in the crook; the near arm is now two pieces, so the forearm comes back over the upper arm, which goes under the collar |
| The face | The brows were the same tone as the skin and hid under the hair | White brows with the lamp on them, lids without a dark patch, a nostril that belongs to the nose |

Found while looking and fixed: the gathered lapel had the same see-through fault over the kerchief; the snowy shoulder showed inside the collar.

Automatic review: no warnings. Hands and details enlarged: `dev/keeper/hands.jpg`. The clip in `render/` is still round 2: it is rendered again once the hands are approved in the image (skill hands).

**Verdict of the user:** after seeing the fixed image and the script for the whole film: «Go ahead with the script.»

## Round 4 · the whole film

### The user on the first mix and on the cast sheet (while the shots are being animated)

- On the music: «For something generated, the music is quite good, honestly. I think it can work.»
- On the cast, from top to bottom and from left to right:
  - baker: «I don't know whether her sleeve is a bit wide»;
  - postman: «his neck is off to one side and the shirt collar is too big; it is as if the head and the neck were displaced from the
    body. The bag's strap, I think, does not reach the bag, and the arm is not drawn: you see the hand and the cuff of the sleeve, but not the arm»;
  - teacher: «she lacks a neck, she has no neck»;
  - violinist: «her left hand is the wrong way round and it is as if she had no left arm, and something strange shows behind her»;
  - sailor: «his left eye has something like a transparency on the face; I don't know whether it is the nose or the eye»;
  - the other eleven are fine; «finer details I will look at when the film is done».
- Causes: necks rooted at the front tip of the collar and not in its middle; a cape over the arm and a strap over both; a far arm that
  goes behind a prop with its hand painted in front of it, and whose elbow came out through the back; a rim light that turned inwards at
  the bump of a nose. The merchant had the second fault too (fingers of the far hand with no sleeve).
- The check that shows them: every person whole and large, one a frame (`dev/castcheck/scene.js`), not the row where everybody is small.

## Round 5 · three viewers who had not read the script

Nobody but its authors had seen the assembled film, and every author had called their shot clear. Three viewers, one job each.

**What did you understand?** The story and its ending came through; the moment they liked best is the line of lights leaving, her
alone, and one light coming back. Lost on them:

| Shot | What they read | Fix |
|---|---|---|
| A2, A3 | Nine o'clock means nothing: which train? | She listens, looks at the clock; a railway card under it says «ÚLTIMO TREN · 9:00» |
| B2 | She has stopped the train herself | The engine is run into a drift up to its lamp; the lamp in her hand sinks when she understands |
| C2, C3 | She runs about with no direction; warms her hands at a door | The wreathed door with light catches her eye; the fist lands on the boards |
| C4 | The girl looks sulky | Surprise, worry, decision, a small smile |
| D1 | Every door opens by itself | The girl's knock opens one, the keeper's another |
| D4 | Who carries the child? Why are they frozen? | The child walks hand in hand; the backs move |
| E1 | The cap is on another head after a cut | She takes it off and puts it on the girl in the frame |
| E2 | The guests are bored; the peak is over before it is read | Her close-up goes from 1.2 s to 2.25 s; the table falls silent for her |
| E3 | There are still people in the train | Empty and dark |

**What does the edit do against the sound?** Cuts mostly right; people that appear or dissolve instead of arriving or leaving
(B4's hole, D2's lights, D3's child); village doors, shovels and steps not heard; no wind in the village.

**What is wrong in the picture?** Thirty faults with second and place (`dev/ROUND5.md`), among them the very ones the user had
pointed at in the cast sheet: a hand off its cuff through the whole first close shot, an arm growing out of a cap, a neck beside its
collar on every turned head, someone headless behind a banister, hands with no owner at the table.

Two of them came from the common rig and were in seven shots: a head turned by mirroring it about the wrong axis (the neck stayed
on the other side), and an elbow bent upwards in the walk and the run. Fixed once, in `figure.js` and `keeper-pose.js`
(`dev/turn/scene.js` shows both).

### What came back

Every shot was corrected by the artist who had drawn its neighbour or its set, against stills enlarged at 1920 and strips of
consecutive drawings; the sound was timed again on what is drawn (every knock, door, shovel and step), with the music untouched.

A fourth viewer, who had read nothing either, saw the whole result and told the story back complete and in order: the lonely supper,
the late train, the drift that comes down again, the run, the girl, the village, the river of lanterns, the barrier, the cap, the chair
kept for her. Their list of faults was sixteen small things, eleven of them only visible on pause: a lantern that hovered over the
snow, two that lit themselves, a sleeve through a shawl, a woman who turned round in one drawing. Corrected before anybody else saw it.

Automatic review: no warnings. No state carried between frames over the 75 seconds (`check-state.mjs`, every 0.75 s). 1800 frames.
Nobody has listened to the sound yet: it is judged by measurement only.
