# Review · twelve-triangles

### Round 1 (auto) · style test, 6 s

The user: «Do the style test.»

Three passes over real frames before showing it. `review.mjs` gives no warnings; the ledger
script says 12 008 triangles in every frame, and that each mesh has the size the counter shows.

| Seen | Changed |
|---|---|
| Teal lost against petrol-green arches | Shade, doors and windows in plum: teal is hers alone |
| The last level cost more than the plaza could pay (14 642 against 9 932) | Meshes trimmed until the sums closed |
| The swarm was half black and hid her | Each triangle shows the lamp its lit side; two streams go round her |
| Chrome read as glass | Houses behind the camera to reflect, mipmaps, more contrast |
| Forearm through the guitar; fingers off the palm; the left hand's little finger at the headstock | Elbow outside the drop, knuckles centred on the palm, first finger at the headstock (`dev/handcheck/hands.png`) |
| Name over the tower and her forelock, out of frame, spikes in the letters | Moved above her, mitred strokes, camera pulled back |
| An eye blank for some frames while her pupils were in the air | Pupils land before the whites |
| The counter over a boot | Stacked on two lines |

Known and left for the user: the picture is silent; the last second is a held pose; the swarm
crosses her face for about a quarter of a second at 3.6 s.

### Round 2 · the base of the full film

The user gave the track (kept in `private/`), its words as a map (never quoted, on screen or here)
and the direction: «Be very original with the video and pay special attention to every pixel and
detail.» «Try to parallelise the work, always following a common direction, and with the parts
fitting together perfectly. You have total creative freedom.»

- **Hands approved by the user** (`dev/tris/hands.jpg`): Tris's free hands, back and palm, at the
  full level and at the flat one. «The hands are approved, carry on with the script.»
- **The town's cast** (`dev/cast/cast.jpg`): fourteen solids with the face set in the skin, whole and
  after selling their backs. Seen and changed before showing it: heads made them any low-poly crowd;
  eyes, brows and cheeks showed through from inside an empty back; the tall porter's head went into
  the stone he carried; the bobbin's red was too near Tris's; a camera beyond z = 11 m sits inside
  the houses behind it.
- **Cast approved by the user.** «The cast is approved, carry on with the sections.»

### Round 3 · the whole film

Seventeen sections animated in parallel on the shared base, then the first whole cut (720 px,
silent) shown to three viewers who had not read the script: one for the story, one for the picture
against the measured music, one for the image. 116 notes. Eight other animators then began to fix
shots they had not drawn; the user set a limit («If you have not finished the video by four, better
not to go on»), so they were stopped after some twenty minutes. What they had saved was looked at
shot by shot and checked, and the lead finished four shots.

| Seen | Changed |
|---|---|
| Nobody understood that weight is the number of triangles | One close, low shot: a man crushed by one smooth orange, another strolling by with a tower on a finger, and the wires of both lit for a beat |
| Clapping that wears hands away read as passing triangles along | Pulled back: faces and hands together, one person after another |
| Her reflection in the ball lay on its side | Upright, centred, held |
| The cheek that no longer fits was hidden by a passer-by | A knock, a hand on the flat cheek, nobody in front |
| Flat neighbours pulled out of the hole: dark boxes on dark boxes | From inside the hole, against its lit wall |
| She follows an arm to where there is no hand: a stray camera | Her eyes, one arm to its blunt end beside her own five fingers, then all of them from above |
| The dropped triangle was under the counter | It lands clear of it, and the hand closes on it |
| The loose triangle was lost in every close shot | Lit from inside and drawn round in light |
| Last haul: a man with empty hands, far away | Close, the triangle over his palms, the neighbours glad |
| Four porters almost black | Light on their faces until they turn |
| Taper stood between her nose and the cheek | Comes round from behind once the gift has gone over |
| The signature was whole for 0.4 s | Whole with the last glint, and held 2.7 s, past the end of the track |

Checks: `check-film` over the 6 750 frames: the counter is right wherever it is counted, nothing
throws and nothing jumps; its one complaint, «camera under the ground» in bars 87–88, is the shot
taken from inside the hole. Not counted by the script: 1 to 9 s of s02, s05, s07, s12, s14 and s17.

The version sent to the user is 1440 × 1080; to meet the limit, everything
after 162.5 s was drawn smaller, 1080 or 960 across, and scaled up. The render in
the repo is 960 × 720 and silent. `review.mjs` was not run on the whole film.

**Known and left**: when she is put down on the bench (215 s) the people who carried her are gone and
only their shadows are left, with her still in the air; the horizon being hauled (bars 61–66) slides more than it is tugged; the
parapet balls read as vases beside her boots; the ball in the last wide is cut by the frame; the
long turning take keeps an even speed; many cameras still start from a standstill.

## Round 4 · the film on an old music channel (test)

The user, on the finished film: «That is exactly what came across. It is really good, honestly. Could
we try some old MTV television filter, noise included?»

`tools/tape.py` codes every frame of the finished film as an NTSC composite signal, damages it and
decodes it, so that dot crawl, late colour, ghosts and snow come out of the signal and not of a
texture laid on top. Three strengths on the same twelve seconds (99.5 to 111.5 s): `air` (a good
aerial), `vhs` (taped at home), `tube` (the tape on a tube set).

| Seen | Changed |
|---|---|
| The tracking slip hid the clapping hands and her whole body | Half the height, half the shift, thinner snow |
| The tube's edges repeated the last line of the picture | The picture is drawn a little larger than the glass |
| Rainbow streaks over everything | A quarter less noise in the colour |

The three side by side: `review/tape-test.jpg`. Sent to the user with the song; the choice is theirs.

The user chose: «The tube television». The whole film then goes through `--look tube`, with:

- the set switched on over the first second (a line that opens, snow, then the picture: the film
  itself comes up from black there, so nothing is lost) and switched off at 280.3 s, the picture
  shutting to a line and the line to one orange triangle, `--power 281.25`;
- seven tracking slips, on hard cuts: 47.25, 75.875, 109.875, 133.083, 159.958, 190.333 and
  230.167 s. None in the last fifty seconds.

Looked at: three frames of every six seconds, two slips at full size, and the switching on and off
frame by frame. The picture is made of 486 lines here, so the parts of round 3 that were drawn smaller
can no longer be told from the rest. The render in the repo is now this one: 800 × 600, silent (noise
is heavy: the full-size copy is 330 MB).

**Approved.** The user: «I take it as approved, let's publish it.»
