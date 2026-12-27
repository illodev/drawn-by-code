# Round 5: the whole film gone over, in its three real paints, with a story for the trap

Read this whole file, then `dev/ROUND3.md` (the five laws, the World API: still true), then the head of the files you use.

## What the user said of round 4 (translated)
«Basically I want a complete going-over, and besides there are several faults. The main one is the three styles. The oil one only looks
like oil when the dogs are seen close; the rest looks too 3D, it does not have the work of an oil painting. The second style has parts that are
better and parts that are worse; some of the models do give the feeling that a generic 3D model has been taken and put there. The micro-details:
the finger on the lighter, a strange thing; some gestures of the hands; when the public has its back to us and the woman's two heels
turn, it looks very robotic; when the little dog comes out through a hole it sort of collapses and goes through the hole. **The dog lacks a
little personality; you don't get to connect with it.** The trap part does not transmit what it should to me. The glass falling right there is a bit
forced. And in the last part there are several faults of drawing and animation; that the anime can really be noticed. That everything is well made, that
the dogs don't seem to have such unnatural movements, that everything looks much more natural.»

They have since seen the three new finishes on seven shots and the new story of the trap in six points, and answered: **«Go ahead with everything.»**

## The finishes (paint/oil.js, spray.js, board.js; film.js runs them over the whole frame)
What you build is the subject; the finish paints it. So **light, value and silhouette decide, not texture**: big clear masses, one
light, a readable outline at the size of a thumbnail. Always judge with the finish on (`tools/shot.mjs` has it on; `--raw 1` leaves it out: fast,
for motion and joins only).
- A (oil): 8 drawings a second, 12 where the lens travels. `Film.gaze(g, x, y, r, k)` tells the painter where to look hardest (faces are told by themselves).
- B (airbrush): 12 a second, 24 in the shots whose lens runs (`Film.HOLD`, in film.js). If a shot of yours changes from one to the other, set `Film.HOLD.B34 = 24` in your file.
- C (anime): 24, the dogs drawn on twos where it helps. `Film.mark(g, fn)` says what is a cel: whatever moves in front of the painted board. Lines are ink, colours are flat, two tones and a rim. Backgrounds are paint.
A shot whose subject is a small dog far away, dark on dark, or cut off by the frame reads as nothing under any of the three: bring the lens nearer, put light behind it.

## Personality: the rules for her and for him
1. **THE SIGN: one ear** (`rig/sign.js`, look at `node tools/shot.mjs cast-sign --at 0,1,2,3`). He lifts his right ear, his head goes over to one side, he waits. She answers with the ear
   on his side, a moment late. `Sign.k`, `Sign.his`, `Sign.hers`, `Sign.glance`. It must be SEEN: the ear whole inside the frame, against something of another value, at least 60 px long at
   1600, on screen a third of a second or more after it is up. It is theirs alone: no other dog does it, and no other ear stands up in a shot where the sign is given.
2. **She never looks at the owner**, his hands, or what he buys. She looks for the hole, or for him.
3. She thinks before she moves: eyes, then head, then neck, then weight. She breathes, swallows, blinks, licks her nose, shifts a paw. A held dog is never a statue; a held dog is never a machine either:
   nothing on a sine that goes on for the whole shot at one pace. One thing at a time, each with a reason.
4. Weight: a paw that lands takes the load (the shoulder sinks, the wrist gives) and does not slide. No leg passes through another, no jaw through a neck.
5. He is a child: clumsy, curious, late by three drawings, falls over his own feet, and gives everything to whatever he does.
6. People: only dark masses with light along the edge, shoes, hands. They act on what they mean, one after another, each in their own time; nobody turns on the spot like a turntable.
7. Hands: use the approved grips of `Hand.uses.*` (look at the image you make of them, contact by contact: does each finger touch what it holds? does any go through?). **A new grip needs the user's yes:
   do not invent one; stage the action so that an approved one does it, or so that the hand is out of the frame.**

## The story of the trap (approved). What it is about: she runs for him
| Shot | What is told |
|---|---|
| A09 | In the straw. He looks up at her, lifts one ear, tilts his head: «I am here». She looks down; hers answers. Then the kiss as it is (its geometry returns at C29). Both faces are seen while they do it |
| A11 | He stands at the bars and makes the sign. She turns her head for it, and the lead pulls her on round the corner before she can answer. He keeps the ear up a moment longer, then it sinks. **A question without an answer** |
| B05 | **The answer.** First half: 60 mm, low, against the fence, looking up the straight: at the right the torn iron and his head out of the hole (`Film.shared.holeIron`, the same place as B20: x 36, z −6.2), one ear up against the light; on the left she comes at us with 4 and 3 at her flanks, and sees him. Second half (on beat 2): her face, close, the lens running with her from the fence's side: her eyes find us (we are where he is), the near ear goes up, holds; then both go flat, her eyes go front, and she leaves the frame: she runs faster than the lens. |
| B06 | The duel with 2, won because of that. Her answering ear is still coming down in the first drawings |
| B11 | Yacht: 2 beats of the ship; then the deck. She lies tied to the cleat. The dancing shoes come nearer, one patent shoe comes down on her lead on the beat and stays: her head is pulled to the boards and the collar bites. She does not look at the shoe; she looks at where the shore was |
| B12 | Vault: the door swings, gold. She stands on three legs. Cut on beat 2.5, close, to the polished steel at her height: in it, bent, she and the forepaw she holds up: the pad dry and split (no blood, no wound). She sets it down, takes it up again |
| B17 | The hand on the rail, a ring more each beat. **No drink.** In its place a pile of betting slips that grows; at each blow slips jump and slide off the rail to the floor. (This is what will burn) |
| B20 | From his side: he hears them, she goes by, and after her he makes the sign. The lens is a little wider and higher than now so that the whole ear is in the frame |
| B21 | Car: it creeps in; its wheel stops against her empty tin bowl: hubcap and bowl side by side, as round and as shiny. In the hubcap, she, bent; in the bowl, nothing. The tyre has pushed it: it rings round on its rim and lies still |
| B23 | The queen: a poster, but she is alive in it: her head sinks with tiredness and the lead takes it up again, on the beat. Once her eyes slide to one side: the hole is there |
| B24 | Cups: one a beat, each bigger. She stretches to see past the first; the next comes down before her eyes; she leans to the other side; the last hides her, and past its edge one ear is still up |
| B26 | Night after night, faster: she with the great clock-disc behind her › his ear at the hole › her ear. Three nights in seven beats (gold, clear · white, rain on the iron and on his nose · red, wind and dust), each shorter than the last. The hole is always `Film.shared.hole`'s |
| B30 | The jacket on, off, on. Each time it is on, he, from the straw, makes the sign; she answers: at once; late; the third time her ear only trembles. He is nearer the lens and his ear is against the light |
| B34 | **The hole is empty.** Beats 0–1.25: she leads, close, the lens of B05's second half; the ear is already up. 1.25–2.5: the picture of B20 (`Film.shared.hole(g, env, b, t, { empty: true })`): the iron, the dark, a weed moving, nobody; their shadows go over it. 2.5–4: from the front: her head stays turned back, BOTH ears up, she looks for him, the stride breaks; 3 goes past her, then 2 |
| B35 | She crosses the line last, still looking back over her shoulder. Behind the rail the expensive shoes turn away one by one, and the torn slips come down and cover the ground |
| B36 | **No fist, no glass.** The kennel (the place and light of B30). The red jacket on its nail. The hand with the rings takes it down (`Hand.uses.jacket`, the way of A10). She does what she does every night: lowers her neck, shuts her eyes, waits for the weight. The jacket comes over her, and goes past. She opens her eyes. The lens has gone with the cloth, down: at the bottom edge of the frame, one small ear |
| B37 | In the same place as B36 (now the kennel of B30, not the terrace). The red cloth falls on something small; it moves, a lump under it; on «she look just like me» (142.2) the head comes out of the neck hole, one ear up: him. It is three times too big. He is delighted; he makes the sign to her. Hers does not answer: she has understood |
| B38, B39 | As they are: he is pushed into box 1; she sees it from the rail |
| B40 | Silence. He, behind the bars, very small in the red: he lifts the ear. Cut on B(55): hers goes up. The lead: one thread |
| B41 | HIT: over the rail and onto the hare, all of her: the muzzle bursts, the arm snaps, the cable tears out of it |
| B42 | Silence, slow. The live cable whips once and throws a spray of sparks on the carpet of slips under the rail; one glows, curls, another; a line of small flames runs along the paper towards the stand. **No orange puddle.** Everything goes orange, into C01 (`Film.shared.leap…`: same calls, same last drawing on both sides) |
| C34 | On her elbows, she cannot. He makes the sign. Nothing. He pushes, he pulls; he makes it again. Her ear answers, barely: and then she gets up |
| C38 | The end. He lifts his ear: «are you here?». Wind. On the very last of the sound, hers |

The same drink, glass or puddle must be nowhere: B17, B31, B36, B41, B42, C01, C04 («a glass» on the ground) and anything of `Props.spill`.

## Continuity (unchanged)
Muzzle on from A10 to B41 on all four. From C01 two thin grey marks of the wire across her nose, and the dark maroon collar with the stub of the lead on her right. After C29 she limps on the right hind leg. Jackets: 1 her, red · 2 black dog,
blue · 3 brindle, cream · 4 blue dog, green: never two of a number in a shot. No other white dog. Ears: running = laid along the neck; listening = half up; head hanging = falling outwards. No blood, no wound, no body in close-up. No lettering but the numbers.

## Faults seen in the stills (the lead's list: yours starts here, it does not end here)
A: A04, A09 her face is a blank wedge when she looks down (no eyes): show the lids, the eye; A09 her eyes cannot be seen from the front · A06, A07 empty middle: what is the picture of? · A12 the four walk with parallel stiff legs: gait, weight, the lead pulling; · A11 at its first instant he is twisted in the air.
B: B02, B05 the «1» of the jacket is a smear when the cloth stretches · B09 its last second (balcony, disc, scraps) nobody can tell what it is · B10, B15 fine; B15 the rail hides the dogs' legs · B12 she is a dark back in the corner · B18 the open glove is a plaster cast: folds, seams, a palm that yields; what is the red thing? (his whistle's cherry-red ball, his cuff link: make it clear or make it nothing but a hand that shuts) · B23 three seconds without a movement ·
B24 she does not react · B25 it was to be paws, furrows and sand in the lens, and it is a rump · B26 the disc is cut straight at one side by something in front of it · B28 after the gate, a rump far away · B29 the clasping fingers look like dough at the wrist · B33 all the dogs sit the same · B21 the two lamps of the car come out of nothing: a car, dark, before they light · B31 she is a speck: the altar is the picture, but she has to be found at once · B35 the last seconds: legs in a row like a shop window · B38 the jacket's cloth passes through his hind legs · B41 her body on the hare is a lump: which leg is which, where is her mouth? · B42 (2:33) nobody can tell what that machine is or what the spark does there.
C: C02 (2:38.9) under the jacket the puppy's head and body do not belong to one animal · C03 the same picture for three seconds · C06, C07 rumps; the puppy in her mouth is lost against her chest · C09 ends bleached · C14, C15 too dark, all the dogs in one pose: eyes, ears, breath · C16 the tower does not read: what falls, and why is there a gap? · C18 the pack is cut-outs at the foot of the picture · C20 confetti: they must be dogs seen from above for the first two seconds ·
C21 from the front the necks are thicker than the heads (bears, not greyhounds): narrow skulls, deep narrow chests, legs under them · C25 the pack at 3:40 is one shape stamped many times · C31 the puppy and her legs are one tangle · C37 her head goes down between two pictures: is it felt? · C23 the melted chrome lies in flat white ellipses with an ink line round them · C24 the hare in the comet is a blob: ears, legs · C26 the brindle's stripes are a tangle near the lens · C27 flat white blots for the pools of light, dogs like sticks · C28 the last picture: whose legs are whose · C32 (4:01.3) a forepaw of hers across the top of the frame · C29 her eyes are lost in the dark patch, a jagged white edge on the muzzle · C35 at the first instant she hangs over the ridge.

## How to work
- **First look, then list, then fix.** For every shot of yours: open its stills in `dev/s-audit/<shot>_{0,1,2}.jpg` (640 px, finished), then a strip of 8–12 neighbouring frames in the fast part. Write your own list of faults a shot (perspective, contact, silhouette, what is unclear, what is dead, what jumps, what passes through what) before touching the code. Then fix, look again at 1280 with the finish, and crop faces, paws, hands and contacts at 1920.
- Names of times: beats of the trap are 0.3896 s, of the flight 0.5024 s; the cuts do not move.
- The approved proofs (A02, A05, B04, B14, B20, C05, C38) are the bar for paint. Do not change them but for what this file asks.
- Look: `node tools/shot.mjs <section> --at 71.3,72.1 --size 1280 [--raw 1]` (the sections yours borrows from are loaded by themselves), clips `--clip 71.17-72.75 --size 640`; the finished whole scene at three moments: `node tools/audit.mjs --only B05,B06 --out dev/s-look-<section>`. Pipe through `grep -v "readback\|GL\|404"`.
- **One browser at a time for each of you, commands of about a minute** (a clip in pieces; `--raw 1` and 640 px for motion). Others share the four cores. If a render dies with «Target crashed», wait a little and do a smaller piece.
- Edit only your own section files (and pages `dev/cast-*.js` you make). A fault in a shared file (rig/, paint/, film.js, shots.js): work round it, report it with the exact change you propose.
- Pure functions of t: no `Math.random`, `Date`, no state between frames. Check two or three moments of every shot you changed with `node tools/state.mjs --only B05,B06` (it paints them in another order and compares).
- No git. No paid services. Nothing generated or downloaded. Never commit or print the song or its words.
- Write each shot's sheet of times and its order from back to front at its head, as the others do; delete what no longer holds. Comments in English.
- You are not finished while a viewer could point at something. When one thing resists after three honest tries, say so plainly in the report.
- **Report** (short): for each shot, what was wrong, what you did, the seconds worth looking at; what you checked and how (state, contacts, strip); what is still weak; proposals for shared files; the new one-line description of every shot whose content changed (for shots.js).
