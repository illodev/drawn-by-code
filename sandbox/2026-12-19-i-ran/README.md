# The Levant Post

[![Vera follows an airmail envelope to a town overhead](render/i-ran.gif)](render/i-ran.mp4)

[Silent film](render/i-ran.mp4) · [Six frames](render/strip.jpg) · [Brief](brief.md) · [Review](review.md)

An original animated film for “I Ran (So Far Away)” by A Flock of Seagulls. Vera follows a letter from her village to a lighthouse in the sky. At dawn she has a choice to make when the envelope tries to escape again. The 6,376 drawings run for 04:25.667 at 24 fps, from 00:38.625 to the end of the local recording.

JavaScript draws the entire sequence. The shared [Painted Fantasy brushes](../../styles/painted-fantasy/paint.js) supply deterministic pigment and paper grain. The cloud lighting in [sky.js](sky.js) adapts the method in [The First Breeze](../2026-12-12-the-first-breeze/air.js). The coast, flying town, cast and edit were drawn for this film. No external image files are needed.

## Under the eaves · twenty-fourth pass

*illodev × Codex*

At 00:50 the tabby follows the mail with its eyes before raising its chin. At 01:28 watch Vera turn away from the harbour. The clips move around the crown and the last of the breeze catches her collar. At 02:35 look up inside the bronze bell. A hinged striker carries the red ribbon.

The letter lands at 03:06. The same paper folds, broken wax and pressed flower appear in the close view at 03:21, the takeoff at 03:52 and the return to the box at 04:15. Look for the bird from the seal beside the hand-lettered signature over the two daisies. The edit and soundtrack cues stay in place.

## Two daisies · twenty-third pass

The last eleven shots run from 03:52.750 to the end. When the paper wings open on the scale, Vera starts forward as she did on the coast road. This time she lets the letter go. Watch the water after the last ripple passes.

[homeward.js](homeward.js) follows the two women at the window. [shallows.js](shallows.js) brings the letter down through the clouds to the rock pool. The fold in [postroad.js](postroad.js) starts above the roof of the box and continues across the cut into the brass slot. In [afterword.js](afterword.js), each leaf grows from a point on a moving stem. The camera comes to rest where it started.

## A fair wind · twenty-second pass

From 03:26.333 to 03:52.750, a moving light joins the pins on the chart behind Mara. The last pin gives way to the sun. Follow the letters past the masthead of a mail schooner and down the length of the sail. The wind catches the cloth and the gull from the wax seal opens its wings in gold thread.

[route.js](route.js) traces the chart and draws both reactions. [daybreak.js](daybreak.js) paints the clouds and the first flight. In [rig.js](rig.js), the seams and the embroidery follow the same piece of linen. [keel.js](keel.js) carves the bird into the stem. [packet.js](packet.js) stages the close passes and the fleet. Run the motion test to check the four corners, the direction of the weave, the paths of the vessels and the petals in the doorway.

## The sorting room · twenty-first pass

From 03:00 to 03:26.333 in the film, follow the letter through an open porthole and onto the pan of a postal scale. When the needle finds the gull on the dial, the whole morning post takes flight. A stray petal draws Vera’s and Mara’s eyes to the same spot above the counter.

[postern.js](postern.js) paints both sides of the brass window, the pigeonholes and the oil lamp. [balance.js](balance.js) carries the weight of the letter from the landing to the close-up of the dial. [delivery.js](delivery.js) stages the departures, the two close-ups and the meeting. The motion test checks the clearance of the wings, contact with the tray, the travel of the needle and the interval between smiles.

## The hanging garden · twentieth pass

The new passage runs from 02:28.250 to 03:00 in the film. Follow the gold fish past the springs under the island. The envelope flies down the lane and catches the ribbon of a brass bell in its wake. In the gallery Mara looks down. The light turns across the roofs and the flowers open in its path. Vera feels the gust before she reaches the grass.

[heights.js](heights.js) draws the terraces, waterfalls, tiles and lantern hill. The same copper roof and ironwork appear in daylight and after dark. [chimes.js](chimes.js) follows the bell, the silk and the keeper. [orchard.js](orchard.js) draws the opening daisies, the arrival and the path over the hill. Run the motion test to check the length of the clapper, the timing of the flowers and the final foot placements.

## Beyond the last lamp · nineteenth pass

The upward tilt holds the distant banks at fixed sizes. The lamps remain attached to the deck as it slips below the frame. The nearby cloud has a deeper underside so the whale can break through the edge of the vapour.

The chase on the coast road at five seconds stays as drawn. Look for the changes on the slope, along the harbour and the flower street and out on the pier. The slope has its own recovery poses. On the way home and on the wet boards the elbow passes the bag strap, the trailing leg extends behind the hips and the front knee rises through the swing. The long shots allow Vera to gain on the camera. The two inserts show the same contacts at a closer scale.

The timing test now checks the direction of drift and the height of each cloud throughout the tilt, whether the pier is still drawn while the lamps are in view, the extent of the backswing, separation of the feet in flight and the rise of the hips between landings.

## One step further · eighteenth pass

The new passage opens at 02:00.750 in the film. Follow the envelope up from the lamps into a moving bank of cloud. A humpback swims out into the aurora. Its eye follows the envelope, then Vera catches the glint. She is off again. The last board of the pier comes up under her shoe as the music breaks. Her next foot lands on a thread of light.

[whale.js](whale.js) draws the flukes, the stroke running along the back, the pleated throat and the eye. [current.js](current.js) follows the whale out of the cloud and across the sky. [pier.js](pier.js) projects the planks and lamp posts, carries the footprints through the running shots and draws the path beyond the last post. The first landing on light is frame 3492. The drawing just before the drum fill is frame 3557.

This adds 660 drawings in Canvas 2D. Both ends of the run and its close-ups use the same distance clock. The water below a step breaks up the reflected leg and the lifted sole throws drops back over its footprint.

## A quicker crossing · seventeenth pass

The running shots share a new sequence of footprints. On the road Vera covers 61 stage units per drawing, with five or six drawings between landings. The ankle rolls forward during contact and the knee leads the returning foot. On the hill she brakes sooner and still stops on the original marks. The tram covers 19.75 units per drawing on the fixed viaduct. The last gulls carry the movement across the empty rails.

The gold fish has 33 frames between leaving the surface and returning to it. Its nose follows the tangent to the arc. A wave passes down the back and the tail flexes at the narrow joint. During the glide the two fins open at different angles as the fish banks. The silver fish follow separate routes and each keeps its size throughout a shot. The drawing times of the petal, lamps and all 45 sections are unchanged.

Run `node sandbox/2026-12-19-i-ran/check-motion.mjs` to check the contacts, the tram crossing, the pitch of all fifteen jumps and a sample of the routes in both directions.

## The return tide · sixteenth pass

The new passage opens on frame 2266, at 01:34.417 in the film. The reflection of the lighthouse breaks over the scales of a fish. At water level its long fins spread and the school takes to the air. Above the fish Vera finds her own letter. The seal is broken. A daisy is tucked under the flap.

A petal breaks away and lands on the wet pier. The gull on the lamp grilles repeats the emblem in the wax. Light travels out towards the island, one pair of lamps per drum beat. The last drawing of this study is frame 2897.

All 632 new drawings are made in Canvas 2D. [shoal.js](shoal.js) paints the reflected light, curved fin rays, splashes and airborne fish. [reply.js](reply.js) follows the letter and the change in Vera’s expression. [jetty.js](jetty.js) draws the wet planks, the standing water, the lines and their bindings, the glass and the cast metal. The flow of the wood grain bends around each knot.

## Enamel and brass · fifteenth pass

The reflection in the headlamp stays almost face on. A shadow crosses the green enamel. At the drum hit on frame 1562, the glint keeps its screen position as the view opens to the viaduct. The tram travels through a held painting for all 80 drawings of that view.

At the lighthouse the camera follows the winding gear up to the lens, then pans to Mara. Each wheel has its own inked outline, open spokes, tooth faces and cut edges. The warm and cool patches on the metal hold their shape while the scratches turn with the wheel. The gears, table, glass, supports and gallery are all drawn on Canvas 2D.

At the gate the chin recedes with the nose. A lock of hair sweeps in front of the ear as the jaw comes up against the neck. These changes cover frames 1523–1641 and 1957–2265. The rest of the picture and all the music cues keep their previous timing.

## In the lantern room · fourteenth pass

The last 26 seconds keep the same music and frame boundaries. The letter crosses a neighbourhood of terracotta and plaster. Shutters, chimney pots and the clock tower pass the camera at different speeds. At the gate the view settles. The hulls rock with the swell while the distance from each anchorage to the horizon stays fixed.

A single camera rises past two brass gears, rounds the turning lens and finds Mara on the gallery. The envelope catches her eye. Back at the gate Vera turns from profile to a rear three-quarter view. The crown, copper clips, ear and stud carry through the turn as the wind lifts the ends of her hair above the collar.

## The answering beam · thirteenth pass

The new passage begins at frame 1642 and runs for 26 seconds. A letter flies above the tiled roofs. Vera stops on the paving under the sea gate. The shadow of the lighthouse passes across her face. The lens turns and Mara catches sight of the letter. A single move back from Vera’s shoulder reveals the lighthouse and the northern lights over the water. Two musical cues share that move.

At the pool, Vera keeps her pose when the second reflection begins to appear. Mara smiles once and follows the paper with her eyes. Vera is already leaning forward when we cut back to the sea wall. A raised binding around the shoe covers the end of the sock. The tram travels 12.4 world units per drawing along the same viaduct. The cat and the left arm study are unchanged.

## Across the viaduct · twelfth pass

The end of the film uses one model of the tram on five spans of masonry. The view moves out from the headlamp and around the cab. The same projection carries the arches, the rail contact, the mouth of the tunnel, the near bank and both anchored boats. The camera settles on frame 1581. Through frame 1641 the tram advances 10.12 world units per drawing, while each boat rolls under its own arch.

Vera watches the envelopes climb with a small smile in profile. A wide shot holds her whole figure from the moment the paper crosses the wall through her push into the return run. The camera follows after her weight moves. The two road runs have different landing times, speed curves and recovery poses. Vera overreaches, regains her balance and later ducks under a wing in the flower street.

The tabby has a narrower wrist and four short toes on each forepaw. The chest lifts as the forelegs straighten. Each paw takes the weight before the other lifts.

## Taking flight · eleventh pass

The camera follows Vera as she breaks into the return run and widens to reveal the sea wall. The shop window stays in frame when she looks down. The reflected lighthouse carries the eye from the water in the metal pail to the headlamp of the tram. A passing catenary mast reveals the viaduct. The cue points at frames 1013, 1405 and 1562 still follow the recording, even where an action now continues across two sections.

On the road Vera now lands every six or seven frames. The camera travels 51 stage units per frame. The supporting foot rolls off the toe sooner and the trailing knee folds more quickly. The arms leave the running cycle for the reach and return gradually. The separate left arm study remains outside the animation.

The letter bends on either side of the wax as the wings open. The tabby adjusts its forepaws in succession and turns towards the envelope. Each smile has a new lip contour and a continuous band of upper teeth. Mara is painted onto a single textured cel before the reflection fades in or out, keeping the neck behind the jaw at every opacity.

## The harbour in motion · tenth pass

This revision keeps the 28 shots, 1,642 frames and recording cues of the ninth pass. The road travels 43 stage units per frame. The interval between landings still follows the shot. During recovery the thigh leads the shin and the toe closes on the road before taking weight. The hill has a separate path for the heel to clear the slope. A portrait now pivots above the coat as the gaze changes, with less sideways tilt. Mara turns towards Vera, lifts her brows and parts her lips before settling into a smile.

One paper texture follows the envelope across every shot. The cat raises its head from its forepaws as the letter crosses the shop window. The village has a sloping edge at the water, with a clear channel behind it for the sailboats. Each boat rolls with its own wave phase. The tram headlamp pulls away in a single camera move. The viaduct uses the same horizon for the masonry, deck, wheels and overhead wire.

## The flower street · ninth pass

The new passage opens on frame 935, at 00:38.958 in the edit. The winged letter lifts off from the pool. Vera chases it back to town. A cat on a shelf follows it past the window. Mara appears first in the florist’s glass and then in a pail of water. As the lighthouse replaces her reflection, the rim of the pail becomes the brass surround of a tram headlamp.

The ninth pass preserved the first 935 frames of the eighth. It added 707 frames, or 29.458 seconds. Both street views use the original footfall timings, with camera travel and ground travel computed in the same coordinate system. The separate left arm study remains outside the film.

## Eyes, glass and canvas · eighth pass

The gallery rails occlude the rotating light source. Light catches the edge of each upright and scatters towards the lens at the end of the shot. During Vera’s turn, the cheek and temple crop the far eye. Her gaze, brow and chin take up the gesture in succession. The far eyelid and iris are most visible in the changes at frames 604 and 928.

[footwear.js](footwear.js) draws the ribbed cotton socks, tongue, lacing, stitched canvas quarters and rubber soles. The near loop of the knot falls over the outer quarter of the trainer. The other passes behind the tongue. The shoe in the pool uses the same ankle and sole coordinates as the running figure. The toe reaches the water on frame 888 and stays immersed until the cut.

## The keeper · seventh pass

The first seven shots retain the previous chase. From frame 467 the letters pass the lantern of the floating lighthouse. A sweep of light leads Vera down to a rock pool. Mara, the keeper, appears beside her in the water. Her pin carries the gull pressed into the wax on the envelope. Vera steps in and the image breaks up.

A [separate drawing study](dev/handcheck/hands.png) compares Vera’s left forearm at frames 81, 113 and 195. The lower row explores turning the palm towards the viewer and curling the fingers together. These three static poses remain outside the film. The transition between them still needs work.

## Vera · sixth pass

An original costume and expression sheet made with the built-in image generator guided this pass. All the drawings in the film are still made in JavaScript. The sheet stays outside the scene. Two copper hairpins, a teal ear stud, a sailor shirt and a short red scarf identify Vera throughout the film. Her gaze follows the letter before she tips her chin up. The laugh holds for the last half-second of the close-up. Her eyes share a stable line as her cheeks lift.

The earlier street run alternated seven and eight frames between footfalls. A separate set of arm poses covers the attempt to catch the envelope at frames 103–125. The camera moves at a steady speed along the wall as Vera gains ground and loses it. The uphill run begins at frame 311. Vera takes six to seven frames per step on the climb, then eight and nine frames to brake. Each footprint has a fixed position and slope. The heel lifts while the front of the shoe still carries her weight. The grass bends under the sole and springs back as the shoe leaves. A second row of stems brushes her ankles.

## Playback and export

Use the repository's Node, Playwright, Chrome and FFmpeg setup. Only the rooftop backgrounds need WebGL 2. Chrome can render them in software. For a faster preview of these shots on a compatible GPU, add `--gpu --from 68.416667` and choose a separate output filename. The full command below uses the software path for the earlier chase and tram shots. Run from the repository root.

```sh
p=sandbox/2026-12-19-i-ran
node "$p/check-motion.mjs"
node engine/review.mjs "$p/scene.js" --cell 400 --cols 3
node engine/render.mjs "$p/scene.js" --size 1920 --crf 16 --out "$p/out/the-levant-post-silent.mp4"
sh "$p/preview.sh" "/path/to/your/recording.mp3"
```

The last command takes the new picture master, trims the supplied stereo audio on its original clock, fades in over 160 ms, keeps the full decay of the last chord and writes `out/the-levant-post.mp4`. The preview script also checks for drawing files newer than the silent master. Only the silent 720p version belongs in `render/`. Keep the recording and the version with music local.

## Drawing and timing

- [scene.js](scene.js) holds the ninety-five timed sections, poses and camera moves. Frame 78 of this study is at 41.875 seconds in the song.
- [vera.js](vera.js) draws the profile, upward gaze, smile and turn away. The jaw runs from the chin to the ear. The shadow beneath it turns with the head while the base of the neck follows the collar.
- [pencil.js](pencil.js) adds a fine grain and breaks up the ink on the portrait drawings. A fixed field of fibres textures each fresh drawing without adding jitter to the painted coast.
- [movement.js](movement.js) times the two arms and both legs, rolls each shoe from heel to toe, solves the knee during stance and leads with the thigh in flight. [stride.js](stride.js) draws the figure, clothes, satchel and extremities from the resulting pose. Two different contours describe the hands, with opposite thumb edges and a shared join to each forearm. The heel counter and the rubber meet on one seam in [footwear.js](footwear.js). The jacket, scarf, hair and bag follow the movement of the shoulders with different delays. The same figure is magnified for the close-ups.
- [check-motion.mjs](check-motion.mjs) checks limb lengths, thumb orientation, wrist speed and changes of direction, footprint positions, sole clearance, blinks and the direction of Vera’s gaze during the smile. It checks the fixed harbour landmarks, travel of the train and support under the cat’s forepaws. It also checks the change in angle of each leg segment, the hull motion from two camera positions, the compositing of the keeper at partial opacity, the far eye through a sweep of 401 head angles and the location of the toe relative to the waterline in the 20 drawings of the step.
- [mail.js](mail.js) folds the wings around the two edges of the envelope. [coast.js](coast.js) paints the shore, tiles, lighthouse and rocks. [cape.js](cape.js) advances the road with the planted foot and moves the meadow from its roots.
- [lantern.js](lantern.js) draws the lighthouse optics, the gallery and the moving beam. [keeper.js](keeper.js) draws Mara. [tidal.js](tidal.js) paints the cove, the reflections and the waves spreading from the shoe.
- [harbour.js](harbour.js) draws the return along the sea wall and the wind-blown laundry. [navigation.js](navigation.js) draws the boats, their reflections and the gulls. [florist.js](florist.js) draws the shop, flowers, window glass and pail. [cat.js](cat.js) draws the tabby on the sill. [tram.js](tram.js) draws the headlamp and the moving car on the viaduct.
- [dusk.js](dusk.js) paints the light on the clouds, the sea and the folds of the aurora. [evening.js](evening.js) draws the sea gate, Vera’s stop and the view over her shoulder.
- [perspective.js](perspective.js) supplies the projection for the roofs and bell tower. [rooftops.js](rooftops.js) paints a texture atlas in JavaScript and builds the west quarter. [beacon.js](beacon.js) draws the winding mechanism, lens and gallery in layers. The tests check the moorings at the gate, the gear ratio, the camera move and Mara’s position across the musical cue.
- [audio.json](audio.json) records the source timing and detected drum onsets for this passage. The passages after the first chase follow the individual drum hits. The timing check in [check-motion.mjs](check-motion.mjs) compares each new cut with the recording.
