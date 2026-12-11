# i-ran

- **Style:** cel-anime (new: a 1990s Japanese TV anime: painted cels over painted
  backgrounds, shot on film, seen on video)
- **Format:** 4:3 (1440 × 1080, as broadcast in the '90s) · 5:04 (304.5 s, the whole song as
  the user uploaded it) · 24 fps
- **Purpose / audience:** a videoclip for «I Ran (So Far Away)» (A Flock of Seagulls, 1982),
  as if it were the opening and insert sequences of an anime that never existed.
- **One-line idea («Aurora», chosen by the user: «the lyrics as they are»):** a shy boy runs
  from a girl with hypnotic eyes who has come down from the aurora, runs all night and day
  without getting away, finds she was only following him to give back the headphones he
  dropped, gives her one night of his town and his music, and when the dawn takes her back he
  reaches twice and goes up in the beam of light with her.
- **The thing that changes:** his run (away from her; away through a whole day and night;
  with her, across the sky) and his walkman (his own bubble; the first music she hears; left
  on the pavement at dawn, still playing).
- **References:** four stills the user gave, for the manner only (kept out of the repo): a
  convenience-store aisle with three teenagers seen from behind in muted, grainy colour; a boy
  sitting among piles of video tapes with heavy chroma fringes and cross-filter sparkles; a
  girl in pink dungarees on a pastel street; a green-haired girl with headphones at a car
  window at night (a modern illustration in the old manner, by Kevin Farias). What is taken
  from them is measured: the thin dark line, flat cel colour with one hard-edged shade, large
  eyes with one or two highlights, hair as a dark mass with few lights, loose gouache
  backgrounds, the soft, grainy, pastel finish of film and video. The cast, the town and every
  drawing are our own.
- **How it is made (decided by the user):** everything is drawn in code, drawing by drawing,
  the way the Tom Petty film was («Runnin' Down a Dream»). No generated images: asked whether
  model sheets should be generated, the user answered «right now I reject doing it with
  ElevenLabs precisely because it comes out worse, and they have no soul; the way we did it
  with Tom Petty is the right path».
- **The cast:**
  - **Riku** (陸, «land»), 17: tousled black hair, an olive T-shirt with a white seagull
    printed on the chest, pale jeans, white trainers, a cassette walkman on his belt and
    orange foam headphones; a rental bag from the video shop.
  - **Akane** (茜, «madder red»), who looks 17: auburn hair down to her waist, a fringe of
    pointed strands that leaves the forehead and brows showing, one lock framing the far
    cheek, the near ear uncovered with a small white cloud clip above it; tawny eyes whose
    rings can ripple; a pale mint summer dress with puffed sleeves, a white round collar and
    a teal ribbon; white sandals. She never speaks. A small round cloud follows her.
  - **Both heads are built on the construction measured on the user's three frames of a
    1990s TV anime** (after «your faces are super deformed and unnatural», «they look more
    like a drawing with none of the essence of anime»): see the skill `style-cel-anime`.
    The frames give proportions and manner only; no existing character is drawn.
- **The place:** a suburb of a Japanese city in the summer of 199X: a covered shopping
  avenue, a video rental shop, a convenience store, a level crossing, a river embankment
  under a railway bridge, rooftops with water tanks, power lines everywhere, gulls.
- **On-screen text (literal):** the title card `I RAN` with `(SO FAR AWAY)`, `アイ・ラン` and
  `遠くまで`; opening credits in the manner of an anime opening (Japanese role, name in Latin
  letters): `主題歌 «I Ran (So Far Away)» A Flock of Seagulls` · `作画 illodev x Claude`; shop
  signs and labels of our own in the town (no real brands); `つづく` on the last card; the
  signature `illodev x Claude` in the film's own lettering. No lyrics as subtitles.
- **Music / rhythm:** the track itself, never committed (`private/song.mp3`; the render in
  the repo is silent). Measured (`tools/`, `song.js`): no click. A drumless opening of 41.9 s;
  the long intro at about 147.7 BPM; the rest between 145.1 and 146.6 BPM. Every bar's
  downbeat is stored as its measured second and every cut is placed on one; word times come
  from a local speech model (no paid service).
- **Signature:** `illodev x Claude`, on the last card, during the fade.
- **Must NOT happen:** generated images; any existing show's characters, logos or places;
  lyrics as karaoke; anyone lip-syncing the song; a threatening alien (she is curious and
  gentle; his fear is his own); a character moved as a cut-out where a new drawing is needed;
  modern objects (phones, flat screens); a finish so heavy that the drawing is lost.

## The song's map (`song.js`; bars are numbered so the drums enter on bar 25)

| Time | Bars | Section | What the music does |
|---|---|---|---|
| 0.00–6.2 | −1–2 | drone | a sub-bass swell out of silence |
| 6.2–41.9 | 3–24 | intro A | no drums: twice, a shimmer of cymbal (6.5, 24 s) opens onto high echoing guitar calls (8.5, 27 s) that settle into a held tone (12.5, 29.5 s); a swell (36.5), a fill (41.45) |
| 41.9–93.9 | 25–56 | intro B | the beat: drums and bass (25), guitar chords answering every other bar (37), the riff (49) |
| 93.9–120.2 | 57–72 | verse 1 | the avenue, the girl, her hair and eyes, hypnotised |
| 120.2–131.8 | 73–79 | chorus 1 | he ran |
| 131.8–133.5 | 80 | stop 1 | the band drops out under the chorus's last line |
| 133.5–146.7 | 81–88 | link | instrumental |
| 146.7–173.0 | 89–104 | verse 2 | the cloud, the beam, the cloud nearer, the aurora |
| 173.0–184.6 | 105–111 | chorus 2 | the chorus again, its long middle line stretched |
| 184.6–186.2 | 112 | stop 2 | |
| 186.2–219.0 | 113–132 | solo | twenty bars of guitar |
| 219.0–245.4 | 133–148 | verse 3 | the hand to her face, she fades; the hand again, floating in the beam |
| 245.4–270.2 | 149–163 | chorus 3 | twice |
| 270.2–271.8 | 164 | stop 3 | |
| 271.8–298.3 | 165–180 | outro | instrumental |
| 298.3–304.3 | 181–184 | fade | |

## Shot list (script v1, to be approved before it is animated)

Times are bars (`Song.B(n)`); a shot named with a line is hit on that line's word.

| Bars | Shot | What happens |
|---|---|---|
| **Intro A** | | **Dusk, without his music** (no beat yet: these are cut in seconds, on what the track does) |
| 0–6.5 s | The falling star | Out of black a pastel dusk sky opens over the roofs; a green light streaks in like a meteor and falls in one straight line, at one speed, behind the houses, where its light stays. |
| 6.5–12.5 s (the shimmer; calls from 8.5 s) | Gulls | On the shimmer, gulls wheel over the river mouth; on each of the guitar's calls one comes past crying, three of them close to us. |
| 12.5–18.5 s (the held tone) | The town | From the embankment: roofs, water tanks, a forest of power lines; a train crosses the bridge with its windows lit and the gulls scatter. |
| 18.5–24 s (the bass) | The avenue lights up | The covered avenue at the hour of the evening shopping, dim under its roof. On the bass (18.8 s) one sign comes on, then another, each striking on its own drawings; then all of them, faster and faster, down to the video shop's neon, letter by letter; and on the bass's rise (22.6 s) the roof's lamps, from the far mouth to over our heads. A mother and her child, an old woman, a man coming home; a cat on the paving looks up at the lamps. |
| 24–29.5 s (the shimmer; calls from 27 s) | The video shop | Shelves of tapes; Riku's finger runs along the spines and stops; the shimmer is the green light passing behind the shop window, which only the shop's cat sees. |
| 29.5–34.5 s | The counter | The clerk stamps the card; three tapes go into a paper bag. |
| 34.5–36.5 s | The door bell | From inside the shop, behind him: he pushes the glass door with his right hand, the bell on its top rail rings, he steps out with the bag under his left arm and turns right along the avenue; the door swings back and the bell rings again. |
| 36.5–40.3 s (the swell) | Headphones on | On the pavement he lifts the headphones from his neck over his ears, and his hand goes to the walkman. |
| 40.3 s–bar 25 (the fill, 41.45 s) | PLAY | Close on the walkman at his belt, from his right: his hand comes down over it, waits, lifts a little and the index presses PLAY on the drum fill; the reels turn. (Not the thumb: with the hand hanging palm in, the thumb is to his front and cannot reach the key behind his hip.) |
| **Intro B** | | **His walk, on the beat** |
| 25–29 | Title | The beat lands and the title stamps in over the avenue as he sets off towards us: `I RAN`, then `(SO FAR AWAY)`, the katakana under it. |
| 29–37 | The walk | The opening proper: he walks in profile while the avenue slides behind him, one step a beat; cut on bar lines to his trainers, the turning reels, his face nodding, and the avenue's people each in their own small loop (a grocer lowering a shutter, a child with an ice lolly, a cat on a wall, gulls on the wires). The credits appear and leave beside him. |
| 37–49 | Omens | The guitar answers every other bar, and each answer is something going wrong as the green light comes down over the town: a shop window of televisions all turns to snow at once; the hands of the station clock spin; every cat in the street looks up; the street lamps go out in a row and come back; his tape warbles and he taps the walkman. He notices nothing but the tape. |
| 49–57 | Night falls | The riff: the level crossing's bars come down and a train strobes across him; the sky is night now; at the end of the street the convenience store glows; its doors slide open on the verse's first beat. |
| **Verse 1** | | **The encounter** |
| 57–59 «avenue» | The aisle | Fluorescent calm. He walks the aisle and takes a magazine from the rack. |
| 59–62 «girl» | Her back | Over the top of the magazine, at the end of the aisle: a girl standing quite still with her back to us, her head bent over a box she has taken from the shelf and is reading. She is revealed on the word. |
| 62–65 echo | The second look | His eyes over the magazine, back down, up again; her head begins to turn. |
| 65–66 «hair» | **The gust** | The shop's door has opened behind him: on the word a gust lifts her long hair into three streaming locks, turns the tags hanging from the shelves and brings a few petals in from the street. It shuts her eyes for two drawings, and then they come up from the box of strawberry biscuits she holds by its corner in front of her chest, whose back she was reading. Framed from the top of her head to her wrist. |
| 66–67 «eyes» | **Her eyes** | Very close: on the word the lids lift, the tawny eyes turn straight to us and the light in each flares into a cross-filter star. |
| 67–68 | **His face** | Close, against the shop window and the night street. On the second «eyes» it hits him: his hair jolts, his eyes go wide, three ticks by his head, a flush, a bead of sweat, and the shop is gone behind a blush of pink with soap bubbles and twinkles drifting up it. |
| 68–70 «hypnotize» | **The rings** | Her iris fills the frame; on the word its rings begin to ripple outwards, one every half beat, and go on past the eye until the whole screen is rings with stars riding them. He is in her pupil, caught, and sinking. |
| 70–72 echo | Time stops | Wide, the two of them facing each other down the aisle, everything stopped (a dropped can in mid-air, the clock's second hand); only her hair moves. |
| 72–73 pickup | The slip | His trainer slides back, the magazine falls, a bead of sweat. |
| **Chorus 1** | | **He runs from her** |
| 73–75 «ran» | Out | On the downbeat he is through the doors, which have barely opened; the headphones are torn off his neck by the door and the walkman drops on the mat. Side on, the run, speed lines. |
| 75–77 (the chorus's second line) | The avenue at speed | The same shops as the walk, shuttered, streaking past; she picks the walkman up at the door, small, far behind. |
| 77–79 «ran» | Towards us | From the front, foreshortened, arms pumping; he rounds a corner and she is standing at the crossing; he skids, turns, runs; she is on the footbridge above. |
| 80 stop (the line the band drops out under) | Postcard 1 | The band drops out and the frame becomes a painted still: him in mid-stride looking back, her eyes vast in the night sky. |
| **Link** | | |
| 81–89 | Out of breath | Under the railway bridge on the embankment he drops against a vending machine; the can falls on a beat; cicadas, the river; he looks back along the bank: nobody. The camera tilts up: one small round cloud is crossing the stars against the wind. |
| **Verse 2** | | **What she is** |
| 89–91 «cloud» | The cloud | She stands in the middle of the empty baseball ground by the river; the round cloud stops above her head and lights from inside. |
| 91–94 «beam» | The beam | On the word the beam comes on, a column of light with motes rising in it; her hair and dress lift. |
| 94–97 echo | Her face in the light | Close, lit from above, eyes closed; they open towards him. His face, lit by her, hair blown back. |
| 97–99 «nearer» | Nearer | The cloud glides his way; the edge of its light crosses the grass to his feet; he steps back. |
| 99–102 «aurora» | **The aurora** | The sky opens in green and magenta curtains over the roofs and the power lines: the widest painting of the film, the two of them tiny. |
| 102–104 echo | Reflections | The aurora in the river, in the windows of the last train, in his eyes. |
| 104–105 pickup | The pivot | His foot turns in the dust. |
| **Chorus 2** | | **He runs on, and the world changes behind him** |
| 105–107 «ran» | Under the aurora | The run again, his shadow in three colours. |
| 107–111 (the chorus's long line) | The world changes | One run cycle, and behind it the world changes on every bar line: the avenue by night, the river at dawn, rice fields at noon, the sea road at sunset, a mountain road by night; he is more ragged in each; and in every sky, small, the round cloud. In two of them she is in the picture too (a bus stop, a crossing), holding his walkman out. |
| 112 stop | Postcard 2 | He is on his knees at the end of a pier, the cloud right above him: a painted still. |
| **Solo** | | **One night** |
| 113–115 | The headphones | She crouches and holds out the walkman. He takes it; she tilts her head at it; he puts the headphones on her. |
| 115–117 | Her first music | The solo is what she hears: her eyes go wide, their rings spin once, her hair lifts in time. |
| 117–131 | The town at night | She wants to see everything, two bars each, cut on the guitar's phrases: the last train (she at the window in his headphones, the city's lights sliding over the glass, the aurora in them); the arcade's crane game; the photo booth and its strip of four pictures; the video shop, where she sits among piles of tapes watching three at once; the convenience store's ice-cream chest; the level crossing, the train's light strobing across the two of them; the rooftop by the water tank, the town below them, the aurora thinning as the east turns pale. |
| 131–133 | First light | She looks up. The cloud is waiting over the baseball ground. She gives him back the headphones. |
| **Verse 3** | | **She goes, he follows** |
| 133–135 «hand» | The hand | The beam comes down on her. His hand goes to her cheek. |
| 135–140 «disappearing» | She fades | Under his fingers she goes pale and clear, the dawn showing through her; motes of her rise up the beam; his hand closes on light. |
| 141–143 «again» | Again | He steps into the beam and reaches up, his trainers leaving the ground. |
| 143–148 «floating» | Floating | Her hand takes his. They float up the column of light, slowly turning, the town falling away under their feet. |
| 148–149 pickup | | They look at each other; she starts to run on the air. |
| **Chorus 3** | | **They run across the sky** |
| 149–157 | With her | Hand in hand they run on nothing, over the roofs and the wires, through the curtains of the aurora, along the tops of the clouds; the gulls fall in beside them; the avenue of the walk goes by far below, seen from above, and the walkman slips from his belt and falls to it. |
| 157–163 | So far away | Higher: the coast, the islands, the line between night and day on the curve of the world. On the last line he looks at her and laughs: he does not want to get away. |
| 164 stop | White | The beam goes out: the frame is white, then the empty morning sky. |
| **Outro** | | **Morning** |
| 165–173 | The avenue wakes | Dawn on the avenue: shutters rolling up, the grocer, the cat, the first train. |
| 173–181 | The walkman | On the pavement by the convenience store the walkman lies where it fell, the reels still turning, the orange headphones beside it. A gull lands and looks at it. The closing credits roll up one side. |
| 181–184 | つづく | The camera rises to the morning sky and one small round cloud going away; `つづく`; the signature `illodev x Claude`. |

## Style test (first thing shown to the user)

Bars 65–70 of the film (107.1–115.3 s, 8.2 s): «the gust», «her eyes», «his face», «the
rings». Both characters in close-up, the convenience store behind them, the effect the song
is about, the finish. What is approved there does not change later.

## Intro B, staged (round 14: bars 25–57, 41.92–93.91 s)

Where he goes: out of the video shop he turns right, which is towards the avenue's near
mouth (z = 0 in `sets/avenue.js`). He leaves the covered avenue by that mouth into the
station road. The road runs on along the same axis (towards −z), past houses, an electronics
shop and the little station (all on its right as he walks, x > 0), to a level crossing.
Beyond the crossing it ends at the convenience store (`sets/konbini.js`), which faces up the
road. Every pan has him walking **screen-right** in profile, his right side and the walkman to
us, so the direction never flips.

The pans are one camera, set to his side (the 1990s anime pan: he walks in place, and the
painted background slides behind him at his walking speed, with the nearer things faster):
- the eye is 2.4 m to his right, at 1.2 m, looking straight across at the avenue's right
  fronts (+x), with f ≈ 1000;
- he walks 0.6 m left of the centre line (x = −0.6);
- what slides past behind him is the avenue's right fronts, then the road's right side.

He takes a step on every beat (about 147.7 BPM), with a stride of about 0.62 m.

**Intro B:**

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 25–29 (41.92–48.41) | Title | avenue `title` (from the road 6.5 m outside the near mouth, down the avenue), signs and lamps lit | He stands where he pressed PLAY, at the video shop's door, small under the title, nodding to the beat. On bar 25's downbeat `I RAN` stamps in, on bar 27 `(SO FAR AWAY)`, on bar 28 `アイ・ラン 遠くまで` under it. On bar 28 he sets off towards us, a step on every beat. (He cannot walk the whole shot: 6.5 s of walking is 10 m, out of the mouth, and the pan on bars 29–32 is the stretch from the shop to the mouth.) |
| 29–31 (48.41–51.64) | The walk | avenue side pan | In profile, a step on every beat. Behind him the old stationer next to the video shop pulls his shutter down for the last time with a hooked pole (bar 30: the shop is closing down), and a mother passes the other way with a child licking an ice lolly. Credit: `主題歌 «I Ran (So Far Away)» A Flock of Seagulls`. |
| 31 (51.64–53.25) | Trainers | low insert | His white trainers on the paving, a step on every beat. |
| 32–33 (53.25–54.88) | Out of the avenue | the same pan | The roof ends at the near mouth: the gate's sign passes over him, the dusk sky opens and the road begins. |
| 33 (54.88–56.51) | Reels | the walkman's `hip` view, walking (Avenue rig `reels`: the road behind, far out of focus) | The reels turn; he walks on, the figure riding each step, his right arm swinging past between us and the walkman. |
| 34 (56.51–58.13) | The station road | road side pan | Houses and walls, a cat on a wall, gulls on the wires. Credit: `作画 illodev x Claude`. |
| 35 (58.13–59.75) | His face | three-quarter close-up (#08's head) | Eyes closed, he nods on the beat, a lock of hair bouncing on twos. |
| 36 (59.75–61.37) | The road | road side pan | The green light hangs low over the roofs ahead. He doesn't look up. |

**The omens:** the guitar answers on every odd bar, and each answer is one omen. He notices
nothing but the tape.

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 37 (61.37–63.00) | The televisions | road pan at the electronics shop | Every screen in its window snaps to snow on the downbeat at once: a weather map, a baseball game, a cartoon cat, a test card. |
| 38 | walk | road pan | |
| 39 (64.60–66.22) | The station clock | insert on the station's front | Its hands spin, then stop at the right time. |
| 40 | walk | road pan, past the station | |
| 41 (67.85–69.47) | The cats | three cats, one per beat | One on a wall, one on a roof, one under a bicycle: each lifts its head to the sky. |
| 42 | walk | road pan | |
| 43 (71.10–72.73) | The lamps | along the road, towards us, him small | The street lamps go out in a row towards us, one per beat, and come back. |
| 44 | walk | road pan | |
| 45 (74.37–76.00) | The tape | the walkman, close | The reels slow and the picture wobbles. He taps the walkman twice with two fingers, and it runs again. |
| 46 | walk | road pan | |
| 47 (77.62–79.26) | The light comes down | wide over the roofs | The green light sinks over the town towards the river while the sky darkens. Tiny, he walks on along the road. |
| 48 | walk | road pan, dusk turning to night | |

**Night falls:**

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 49–51 (80.89–84.13) | The level crossing | from across the tracks | The signal's lamps blink in turn and the barriers come down. He stops at the barrier, nodding. On bar 50 the train comes through between us and him, and its lit windows strobe across him. |
| 51–53 (84.13–87.37) | Night | wide down the road over the crossing | The train is gone and the barriers rise. It is night now, with stars. He crosses. |
| 53–55 (87.37–90.66) | The convenience store | down the road to its end, from behind him | At the end the store glows and lights the road. He walks towards it, small. |
| 55–57 (90.66–93.91) | The doors | the store's front | He comes up to the doors. On the verse's first beat (93.91) they slide open, and the white light spills out on him. |

**Who draws what:**
- **Sets (two agents):**
  - one does the avenue's side pan and the station road (its pan, the televisions, the
    station and its clock, the cats, the lamps);
  - one does the level crossing and its train, the night road, the convenience store's front
    and the wide of the light coming down.
- **Riku (the figure's agent, after its current round):** his walk from the front and in
  profile, the trainers, his face nodding, the tap on the walkman.
- **The lead:** the title, the credits, the reels, the block's file, its cuts and its joins.

## Verse 1, staged (round 15: bars 57–73, 93.92–120.21 s)

Where: the convenience store at the road's end (`sets/konbini.js`, its plan in metres: x from
the front window's glass into the store, z along the window aisle from the door's end to the
fridges). He comes in by the doors at the near end of the window wall (z ≈ −3…−2.1), turns
into the window aisle (x 0.42–1.52) and stops at the magazine rack along the glass (x 0–0.42,
z −1.0…4.3), at about z 1.7. She is at the aisle's far end by the fridges (0.95, 4.15), her
back to the door, facing the fridges, reading the back of a box of strawberry biscuits she
has taken from the gondola on her right. The night street is behind the glass, the video
shop's sign across it. Bars 65–70 are the style test (`segments/gaze.js`), already approved;
the shots round it lead into it and out of it.

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 57–59 (93.92–97.17) | The aisle | `enter` (new: from just in front of where she stands, back down the window aisle to the doors; she is behind the camera) | Fluorescent calm, a hum. The doors close behind him; he walks up the aisle towards us, a step a beat, slows at the rack, and on bar 58's third beat takes a monthly from the sloping tier with his right hand, opens it with both. |
| 59–62 (97.17–102.13) | Her back | `over` (new: at his eye, just over the magazine's top edge, down the aisle) | The open magazine fills the lower half of the frame, soft. On the line's cue word (song.js WORDS `girl`, 99.17 s) he lowers it a hand's width, in three drawings: at the aisle's end a girl stands quite still with her back to us, her head bent over the box. Nothing moves but the end of her hair in the fridges' draught and the tubes' flicker. |
| 62–64 (102.13–105.42) | The second look | `eyes` (new: close on his face from down the aisle, the window and the night street behind him) | His eyes over the magazine: up to her, back down to the page, up again and held. |
| 64–65 (105.42–107.08) | She turns | `akane` (the style test's own) | Her head begins to turn towards us, a lock sliding off her shoulder; on 107.08 the doors open behind him and the gust is the style test's first shot. |
| 65–70 (107.08–115.25) | The style test | (`segments/gaze.js`) | The gust, her eyes, his face, the rings. |
| 70–72 (115.25–118.54) | Time stops | `stop` (new: from by the gondola's near end, past him at the rack to her at the aisle's end; `aisle` had him covering her) | Everything stopped: a can he knocked off the rack's end hangs in mid-air, the clock's second hand stands still, the tubes don't flicker, a petal from the gust hangs; only her hair moves, slowly, on its own wind. |
| 72–73 (118.54–120.21) | The slip | `feet` (new: low on the floor at his trainers, the floor's reflections) | His trainer slides back on the floor, the magazine drops into frame and lands open, a bead of sweat falls past. On 120.21 (chorus 1) he is gone. |

**Who draws what:**
- **The set (one agent):**
  - the new views `enter`, `over`, `eyes` and `feet`, each painted at the style test's bar;
  - the doors at the near end, so the `enter` view sees them close behind him;
  - the time stop's props: the can in mid-air, the clock's still hand, a petal;
  - the magazine itself, as a prop with its own drawing: the cover of a monthly of our own,
    open pages, falling.
- **Riku (the figure's agent, after intro B):**
  - his walk up the aisle from the front;
  - taking the magazine and holding it open with both hands (a hand check);
  - his eyes over it;
  - the slip.
- **Akane (an agent):**
  - her back with the box, standing still;
  - the head beginning to turn;
  - her hair moving alone in the time stop.
- **The lead:** the block (`segments/verse1.js`), its cuts, the joins with intro B's doors
  and the style test.

## Chorus 1, staged (round 16: bars 73–81, 120.21–133.46 s)

Where: he runs out of the store and back up the road the way he came, towards the crossing
and the station. Every side-on shot has him running **screen-left**, the opposite of the walk:
the same painted fronts slide the other way, and we see his left side (the walkman is left on
the store's mat). Running is a step of about 2.0 m on every beat (the music's drive), about
4.9 m/s, three times the walk, on twos. Bar 80 is the band's stop, a painted still (the 90s anime «harmony»
frame).

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 73 (120.21–121.88) | Out | crossing `front` (the doors from outside, as on bars 55–57) | On the downbeat the doors have only begun to open; he squeezes through them sideways towards us. The door's edge catches the headphones' cord: the headphones are torn off his neck and the walkman drops on the mat and bounces once. He runs out past the camera on the third beat; the doors finish opening on the empty mat, the walkman on it and the headphones beside it. |
| 74 (121.88–123.54) | The run | close side-on, against speed lines (no set: streaks in the night's blues, the street lamps smeared into lines) | Waist up, running screen-left: arms pumping, hair streaming back, mouth open, a bead of sweat flying off behind. |
| 75 (123.54–125.17) | The road at speed | road side pan at night, the other way at running speed | Full figure, screen-left. The houses and the shuttered electronics shop smear past behind him (the far layers smeared along the run); a lamp's light sweeps over him every half beat. |
| 76 (125.17–126.83) | She picks it up | crossing `mat` (new: low by the store's doors, looking up the road) | In the foreground she comes out of the doors and kneels for the walkman on the mat, her back three-quarters to us; far up the road, small (about 30 m off), he is still running away. She looks up after him. |
| 77 (126.83–128.46) | Towards us | crossing `run` (new: low on the road in front of him, looking back to the store) | Foreshortened, arms pumping, running at us; he runs in place and the painted road behind him is pushed in about its vanishing point (the 90s background track-in), the street lamps' light sweeping over him. |
| 78 (128.46–130.13) | At the crossing | crossing `crossing` (from the store side, as on bars 49–51) | He runs into frame from under the camera, away from us towards the crossing, and skids: she is standing between the barriers on the tracks, facing him, the walkman held in both hands. |
| 79 (130.13–131.75) | The footbridge | crossing `bridge` (new: from low by the station, up at the footbridge over the tracks against the night sky) | He has turned and run along the fence; he skids again and looks up: she is on the footbridge above him, at its rail, her hair lifting. |
| 80 (131.75–133.46) | Postcard 1 | a painted still | The band drops out and the frame becomes a painting: him in mid-stride looking back over his shoulder, her eyes vast in the night sky behind him with the stars in them. |

**Who draws what:**
- **Riku's run (an agent):** the run as a rig (`Mob`'s skeleton running: flight, knee lift,
  lean, arms pumping with bent elbows), side-on, from the front, from behind; the skid; the
  look back; his hands running (loose fists: a hand check).
- **The sets (the crossing's and the road's agents, after their rounds):** the store's doors
  from outside opening on him, the walkman and headphones on the mat; the road pan the other
  way at running speed, from the store to the crossing (z −205 → −124); the new views `mat`,
  `run` and `bridge` (the footbridge).
- **Akane (her agent, after verse 1):** small at the doors, kneeling for the walkman; standing
  on the tracks holding it; on the footbridge.
- **The lead:** the block (`segments/chorus1.js`), the speed lines, the postcard's painting,
  the cuts and the joins.

## Link, staged (round 17: bars 81–89, 133.46–146.67 s)

Where: the town at the river's mouth (`sets/town.js`, its plan in metres), at night. He has run
to the river and along the left bank's crest path (x 26…29.5, y 7.5) to where the railway's
viaduct crosses over it (z ≈ 150, the rails at y 12): under the viaduct a drinks machine stands
lit against a pier, the river beyond the path's rail, the red truss bridge over the water.

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 81–83 (133.46–136.79) | Under the viaduct | town `under` (on the crest path under the viaduct, the machine against the pier), as still 046 frames it | He leans back against the machine, head down, a paper bag hanging from his hand, getting his breath back: his shoulders heave, the arm and the bag riding on them, his head dropping as the air goes out. The camera creeps in. (Round 38: the still's own figure. No run in and no slide down the machine: a still holds neither.) |
| 83, three beats (136.79–138.01) | The can | town `tray` (the machine's tray, low), as still 047 | The tray is empty for three frames; the can comes down in two, hits the floor on the off-beat, hops, rocks and settles. The cut leaves when it has. |
| 83's fourth beat–85 (138.01–140.07) | He rests | town `rest`, as still 048 | He sits against the machine, eyes shut, head over to one side; the air goes out of him. He breathes in deep, his head comes up and his eyes open on the third beat of bar 84. |
| 85–86 (140.07–141.71) | He drinks | town `sip` (a cut in on the same axis), as still 049 | The can is at his mouth; he tips it, his eyes close, he swallows twice, comes back down and his eyes open. |
| 86–87 (141.71–143.33) | The bank | town `path` (his eye line along the crest path the way he came), as still 050 | The empty path under its few lamps, the grass stirring, the river black with the town's lights in it. Nobody. |
| 87–89 (143.33–146.67) | The cloud | town `tilt` (one tall painting, the camera already above him), as still 051 | The camera rises the last fifth of the way past the viaduct's edge to the night sky and slows to a stop: stars, a few thin clouds drifting left with the wind, and one small round cloud crossing them to the right, against it. |

## Verse 2, staged (round 18: bars 89–105, 146.67–173.00 s)

Where: the riverside baseball ground on the flood plain under the left bank (the town's plan): a
chain-link backstop, two benches, a scoreboard of painted boards, the diamond's worn earth,
the grass to the water; the bank's slope and the town's lit windows above it; downstream the red
truss bridge. He stands at the top of the bank's slope; she is in the middle of the ground.
Cue words are song.js's WORDS (`cloud`, `beam`, `nearer`, `aurora`).

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 89–91 (146.67–149.96) | The cloud | town `ground` (new: from the bank's slope, down at the ground) | She stands in the middle of the empty ground holding his walkman. The round cloud slides in from the cut and stops right above her on the cue word `head` (148.52 s), then lights up from inside by bar 91. |
| 91–94 (149.96–154.88) | The beam | `ground`, lower and closer | On the cue word a column of light comes down from the cloud onto her: motes rising in it, her hair and skirt lifting. |
| 94–96 (154.88–158.17) | Her face in the light | close on her | Lit from above, eyes closed; they open, towards him. |
| 96–97 (158.17–159.83) | His face | close on him | Lit by her from below the bank, his hair blown back. |
| 97–99 (159.83–163.13) | Nearer | low behind him on the bank | The cloud glides his way; the edge of its light comes up the grass to his trainers; he steps back. |
| 99–102 (163.13–168.04) | The aurora | the widest: high over the river, upstream | On the cue word the sky opens in green and magenta curtains over the roofs and the power lines: the widest painting of the film, the two of them tiny on the ground. |
| 102–104 (168.04–171.33) | Reflections | three inserts | The aurora in the river (bar 102); in the windows of the last train crossing the red bridge (103, first half); in his eyes (103, second half, held). |
| 104–105 (171.33–173.00) | The pivot | low at his feet | His trainer turns in the dust, and he is off (chorus 2). |

**Who draws what (link and verse 2):**
- **The river at night (an agent, `sets/town.js`):** the night painting of the town's plan; the
  views `under` (with the drinks machine and its can insert), `path` and `ground`; the
  riverside baseball ground; the night sky with its stars and the round cloud, for the tilt-up.
- **The sky's events (an agent, later):** the cloud lit from inside, the beam, the aurora's
  curtains and their reflections.
- **Riku and Akane (their agents, after chorus 1):** his slump, sitting and panting, the can held
  to his cheek (a hand check), the look back; standing, stepping back, his lit face and eyes, the
  pivot. Her standing with the walkman, the beam lifting her hair and skirt, her face in the light.
- **The lead:** the blocks (`segments/link.js`, `segments/verse2.js`), cuts and joins.

## Chorus 2, staged (round 19: bars 105–113, 173.00–186.21 s)

Where: nowhere and everywhere. The run carries him out of the town and through places the film
has not shown; behind one run cycle that never stops, the world is swapped on every bar line. He
runs screen-left all through, as in chorus 1, at the same pace (a step of 2.0 m on every beat).

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 105–107 (173.00–176.29) | Under the aurora | town: the crest path side-on, low, the aurora over the roofs | The pivot's push-off becomes the run: full figure, screen-left along the crest path. The aurora's curtains hang over the roofs; his shadow falls three ways on the path, one for each light (the aurora's green, its magenta, the lamps' white), each shadow its own colour. |
| 107–112 (176.29–184.58) | The world changes | one camera, side-on, full figure (the run's side view); the painted strip behind him slides at running speed and is swapped for another on each bar line, the figure going on unbroken across the cut | One world a bar, each with its own hour and light on him. **107** the avenue by night, shuttered (avenue.js's side pan at night). **108** the river at dawn: the crest path again, the sky pale gold, mist on the water. **109** rice fields at noon: a raised path between flooded paddies, the mountains blue, a heat shimmer; she stands at a country bus stop, holding his walkman out to him as he passes, and does not move. **110** the sea road at sunset: a guard rail, the sea, the sun on the horizon; she is at a level crossing by the shore, holding it out again. **111** a mountain road at night: a single lamp, a hairpin bend, cedars. He is more worn in each: shirt untucked (108), dust on his trousers and sweat (109), a sleeve torn at the seam (110), a lace undone and his hair wild (111). In every sky, small and always at the same place on the frame (upper right), the round cloud. |
| 112 (184.58–186.21) | Postcard 2 | a painted still (the harmony again) | The band's second stop: at the end of a wooden pier at night, he is on his knees, spent, his hands on the boards; the round cloud right above him, its glow lying on the boards round him and on the black water. Held with a slow push-in; the cloud's glow breathes on twos. |

**Who draws what:**
- **The journey's sets (an agent, `sets/journey.js`):** four long painted strips for the run's
  side camera, each a world at its hour, slid at running speed: the river at dawn, the rice fields
  at noon with the bus stop, the sea road at sunset with its level crossing, the mountain road at
  night; and the pier at night for postcard 2. The avenue's night strip is avenue.js's; the crest
  path under the aurora is town.js's.
- **Riku (his figure's agent, after the link and verse 2):** the side-on run at full figure (the
  run as it is), with the wear as options (untucked, dust, torn sleeve, lace, hair); kneeling on
  the pier with his hands on the boards (a hand check).
- **Akane (her agent):** standing at the bus stop and at the crossing, holding the walkman out in
  both hands (the grip of chorus 1's crossing, seen side-on).
- **The sky's events (their agent):** the aurora over the crest path; the round cloud's glow.
- **The lead:** the block (`segments/chorus2.js`), the three-coloured shadows, the cuts on the bar
  lines, postcard 2's painting.

## Solo, staged (round 20: bars 113–133, 186.21–219.04 s)

Where: the pier where postcard 2 left him, then the town at night as she wants to see it, place
by place, two bars each, cut on the guitar's phrases; it ends at first light over the baseball
ground. The solo is instrumental: the cuts follow the guitar, every place has one thing she does.
The places already built come back seen with her (the video shop, the store, the crossing); four
are new.

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 113–115 (186.21–189.50) | The headphones | journey `pier`, closer and lower than postcard 2 | She has come down the beam onto the pier's end: she crouches in front of him and holds the walkman out in both hands. He takes it (bar 113's third beat); she tilts her head at the headphones; on bar 114 he lifts them over her ears, his hands on either side of her head (a hand check: two hands, a pair of headphones, her hair under the band). |
| 115–117 (189.50–192.75) | Her first music | close on her (the style test's close-up, at night, the headphones on) | The solo starts in her: her eyes go wide; their rings (the 'hypnotize' rings) spin once outwards; her hair lifts in time, a lock on every beat. |
| 117–119 (192.75–196.04) | The last train | new: inside a local train's carriage at night, side-on to the window | She kneels on the bench seat facing the window in his headphones, her hands on the glass; the town's lights slide across the glass and across her face; the aurora in the window's top. He sits beside her, looking at her, not out. |
| 119–121 (196.04–199.29) | The crane game | new: an arcade's crane game, from inside the glass case among the prizes | Her face pressed to the glass, his hand on the joystick; the claw comes down on a plush gull, lifts it, drops it on bar 120's downbeat. She laughs. |
| 121–123 (199.29–202.58) | The photo booth | new: the booth's own camera, then its strip | Four flashes on the beats of bar 121: four poses (she startled, she copying his peace sign, she trying on his frown, the two of them laughing); on bar 122 the strip drops out of the slot and we see the four pictures in it. |
| 123–125 (202.58–205.83) | The video shop | videoshop.js, its shelves at night | She sits on the floor among piles of tapes with three televisions on at once in front of her (three different cartoons, ours: no real show), the headphones on; he leans on the shelf watching her watch. The shop's cat on her lap. |
| 125–127 (205.83–209.13) | The ice-cream chest | konbini.js, the chest by the counter | She slides the chest's lid and the cold breathes out white over her face; she picks two ice lollies and holds one up to him. |
| 127–129 (209.13–212.42) | The crossing | crossing.js `crossing`, at their height | The two of them at the barrier, eating the lollies; the last train passes and its windows strobe light across their faces on twos. |
| 129–131 (212.42–215.67) | The rooftop | new: a flat roof by a water tank above the river town | Sitting side by side against the water tank's legs, the town below; the aurora thins as the east turns pale. Her head drops onto his shoulder. |
| 131–133 (215.67–219.04) | First light | town `ground` at dawn, then close on the two of them | She looks up: over the baseball ground the round cloud is waiting, lit from inside. She takes the headphones off and gives them back to him. |

**Who draws what:**
- **The solo's new places (an agent, `sets/night.js`):** the carriage interior (its seats,
  straps, the window with the town sliding past), the arcade's crane game from inside, the photo
  booth (its curtain, its camera, the strip's four frames), the rooftop with its water tank.
- **The existing sets (their agents):** the video shop at night with its three televisions; the
  store's ice-cream chest; the crossing at their height; the ground at dawn.
- **Akane and Riku (their agents):** crouching with the walkman held out; the headphones put on
  her (a hand check); her eyes' rings and hair on the beat; kneeling at the window; the claw's
  joystick; the four booth poses; sitting among the tapes; the lid and the lollies (a hand check);
  sitting against the tank, her head on his shoulder; the headphones given back.
- **The lead:** the block (`segments/solo.js`), the cuts on the guitar's phrases, the strip's
  four pictures (drawn from the four poses), the lights sliding over the glass.

## Verse 3, staged (round 21: bars 133–149, 219.04–245.42 s)

Where: the riverside baseball ground at first light (the town's plan), where the solo left them,
the round cloud waiting over it. He has his walkman and headphones back. Cue words are song.js's
WORDS (`hand`, `face`, `vanishing`, `hand-2`, `again`, `floating`, `light`, `light-2`).

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 133–134 (219.04–220.71) | The beam | town `groundDawn` (new: the ground at first light, low, the two of them in the middle) | On the downbeat the beam drops from the cloud onto her: the column of light, motes rising, her hair and skirt lifting. He stands at its edge, half lit. On the cue word `hand` his right hand comes up. |
| 134–135 (220.71–222.38) | The hand | close two-shot, side-on, both in profile | His palm comes to her cheek on `face` (220.9): the back of his hand towards us, the fingers along her cheek towards her ear. She leans her cheek into it and closes her eyes (a hand check). |
| 135–138 (222.38–227.31) | She fades | the same two-shot, a slow push-in | From `vanishing` (222.71) she pales and goes clear from her edges inwards, the dawn showing through her: first the ends of her hair and her skirt, then her arms, then her face last. Wherever she has gone clear, motes of her rise up the beam. Her hair lifts. At the end only her face is left under his hand, eyes closed, smiling. |
| 138–139 (227.31–228.96) | Light in his hand | insert on his hand | The last of her is motes between his fingers. The fingers close on light, which leaks out between them and rises (a hand check). |
| 139–141 (228.96–232.25) | Alone | low behind him, up the beam | He stands alone in the column, head back. The motes climb to the cloud; the morning is all round it. |
| 141–142 (232.25–233.92) | Again | low at his side | On `hand-2` (232.89) he reaches up into the light, his right hand open; on `again` (233.73) he steps in. |
| 142–143 (233.92–235.54) | Off the ground | insert on his trainers | His trainers leave the dust; dust and motes rise with them. |
| 143–145 (235.54–238.83) | Her hand | up the beam, from below his hand | On `floating` (235.81) her hand comes down out of the light and takes his: palm to palm, her fingers over the back of his hand (a hand check). She is whole again, in the light above him. |
| 145–147 (238.83–242.13) | Floating | wide, the ground and the town below | They float up the column hand in hand, slowly turning; the ground, the bank and the town fall away under their feet. On `light-2` (241.01) the beam brightens. |
| 147–149 (242.13–245.42) | The look | close two-shot in the air | They look at each other. On bar 148's pickup (243.79) she grins and starts to run on the air: her foot pushes on nothing, and a ring of light spreads under it. |

## Chorus 3, staged (round 22: bars 149–165, 245.42–271.83 s)

Where: the sky over the town at sunrise, then higher and higher. They run screen-left hand in
hand, one step a beat at his pace, on nothing: a ring of light spreads under every footfall. She
is a half step ahead, pulling him.

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 149–151 (245.42–248.75) | Over the roofs | side-on at their height, 20 m up, tracking | The river town's roofs at sunrise slide by below: water tanks, laundry, antennas, the river. |
| 151–153 (248.75–252.04) | The wires | low from a rooftop, up at them | They cross over a street's forest of power lines. The wires slide past in front, and sparrows burst off them as the two pass. |
| 153–154 (252.04–253.67) | The walkman slips | insert at his hip, side-on | The walkman's clip slides off his belt. The headphones' lead tugs them off his neck and both fall away. |
| 154–155 (253.67–255.33) | The avenue from above | top-down, high over the covered avenue | Far below, the avenue of the walk, its arched roof catching the first sun, and the store at its end. The walkman tumbles down towards the store's forecourt, the orange headphones trailing, and lands there. |
| 155–157 (255.33–258.67) | Through the aurora | from the front, towards us | They run at us through the aurora's last curtains; green and magenta wash over them and fade in the sunrise. Gulls fall in beside them, one on each side. |
| 157–159 (258.67–261.96) | The cloud tops | side-on above the clouds | They run along the tops of clouds lit gold, their feet kicking up wisps. The gulls drop away. |
| 159–161 (261.96–265.25) | The coast | very wide, high | Below them the coast, the bay and the islands in the morning. The two of them are tiny, crossing it. |
| 161–163 (265.25–268.54) | The curve of the world | the widest | The line between night and day on the curve of the world. They are tiny against it, still running, under a slow push-in. |
| 163–164 (268.54–270.17) | He laughs | close on him, then on her | On the last line he looks at her and laughs: he does not want to get away. She laughs back. |
| 164–165 (270.17–271.83) | White | | The beam's light goes out: on the downbeat the frame whitens to white, then the white thins into the empty morning sky. |

## Outro, staged (round 23: bars 165–185, 271.83–304.96 s)

Where: the avenue and the store in the morning. Instrumental, then the fade.

| Bars (s) | Shot | View | What happens |
|---|---|---|---|
| 165–168 (271.83–276.77) | The avenue wakes | the covered avenue at dawn, down its length (intro A's camera, avenue.js `dawn`) | The roof's lamps go out arch by arch, far to near; shutters roll up on the beats (L10, L8, R3: the set's timetable, `Avenue.dawnOut()`); the cat sits in the sun's tongue and its ear turns to the first train, heard and not seen (275.94). |
| 168–170 (276.77–280.06) | The first train | the level crossing at dawn (crossing.js `crossingDawn`) | The bars are down; the first train crosses two beats in, its windows nearly empty in the morning light; the bars rise. |
| 170–173 (280.06–285.00) | The greengrocer | the avenue side-on at dawn (avenue.js `adawn`) | He carries a crate from his handcart to the stall, sets it down, squares it, looks down at the cat watching him. **Gated** (`GROCER_APPROVED` in outro.js) until the user approves his hands. |
| 173–175 (285.00–288.29) | The store in the morning | the store front at dawn (crossing.js `frontDawn`) | The night has gone out of its sign; the delivery's trays by the doors; two beats in, the doors slide open for nobody and close. Low on the pavement, small in the foreground, something orange. |
| 175–181 (288.29–298.33) | The walkman | low on the pavement by the store (`pavement`, closer as `pavement2` from bar 177) | The walkman lies where it fell, the orange headphones beside it, its reels turning. A gull lands two beats in and looks at it, head tilted; at bar 178 it pecks once at a pad; at bar 180 the tape runs out: the PLAY key pops up and the reels stop. The closing credits roll up the right third throughout. |
| 181–185 (298.33–304.96) | つづく | from the pavement up to the sky, one camera | The camera rises to the morning sky: one small round cloud going away. `つづく`, and the signature `illodev x Claude`. The fade. |

(Round 24: restaged on the road agent's dawn avenue. The first train stays at the crossing, since
the cat in the wide hears it; the avenue's second shot down the row is dropped; the store front is
two bars and the walkman six, so the credits have room.)

(The walkman's fall moved from verse 3 to chorus 3, bar 153, over the avenue, so that it lands
by the store where the outro finds it.)

**Who draws what (verse 3, chorus 3, outro):**
- **The sky's events (an agent, `sets/skyev.js`, global SkyEv):** the round cloud lit from
  inside, the beam and its motes, the aurora's curtains (verse 2, chorus 2's crest, chorus 3's
  passage through them), the light ring under a footfall on air, the fade's motes, the white.
- **The town at first light (the town agent, after its night views):** `groundDawn` and its
  inserts (the hand, the trainers), the views up the beam, the floating wide.
- **The air (an agent, `sets/air.js`):** the roofs from 20 m up at sunrise, the wires from a
  rooftop, the avenue from above with the store, the cloud tops, the coast and the islands, the
  curve of the world.
- **The morning (the road and crossing agents):** the avenue at dawn, the crossing at dawn with
  the first train, the store front at dawn and the pavement where the walkman lies.
- **Riku and Akane (their agents):** the hand on her cheek, the fade (her figure going clear
  from the edges in), the hand closing on light, reaching up, the trainers lifting off, the hands
  joining, floating hand in hand and turning, running on air hand in hand (side-on and from the
  front), the laughing closes; the walkman slipping off his belt. Every hand a hand check.
- **The gull (cast/gull.js):** landing, looking with its head tilted, pecking.
- **The lead:** the blocks (`segments/verse3.js`, `segments/chorus3.js`, `segments/outro.js`),
  the cuts and joins, the credits, `つづく` and the signature.

## The 107 reference stills (round 36) and what they are for

The user made a reference still for every shot (private, `private/refs/full/`, with a
`planos.json` giving each still's shot, time and prompt). **They are the standard for how each
shot must look, not pictures to copy**: «the references were to know how it had to look, not to
copy it as it is».

- Round 36 traced every still whole into a plate and moved it as cels (`dev/plates/scene.js`,
  `plates/*.args`, `shots/`, `cast/plate.js`, `tools/plate.py`). The user rejected it: «copying
  the landscape has made everything lose its life». It is kept as a tool, not as the film.
- **The film is the animated one**: rigs and traced character cels on sets built and animated in
  code (`dev/clean/scene.js` is the whole film without labels; `scene.js` the labelled opening).
- **From the stills:** the characters (what the stills were made for: «what is worst are the
  characters, that is why the references»), traced out of their shot's still and played in the
  living set; and, for the sets, colour, light and level of detail as a standard to measure
  against. A set is never a traced still.
- `plates/timeline.js` gives each still's shot its times (113 shots on the bars of `song.js`; six
  have no still of their own: 013b, 017a, 020b, 055b, 098b, 101b).
- **Differences between stills** (shoes, small details of a set that change from one still to
  the next) are the stills' own: the user called them minor.

**How a still is used (rounds 37–38, on the machine under the viaduct, waiting for the user's
word):** its figure alone goes into the film (`cast/stills/NNN.js`, placed by `Plate.cel` in the
set the segment draws and moves) and it moves by its own traced points (`Plate.rig`, the layer's
`pose`): a breath, a move of the head, the lids, what a hand holds. A still holds no walk, run or
turn: those need their drawings. Its colours and light are a standard for the set, object by
object: what is measurably another colour on the stills is repainted in the set; no tone is laid
over the frame (round 37's was rejected: it greyed the painting). The set is never taken from
the still.

