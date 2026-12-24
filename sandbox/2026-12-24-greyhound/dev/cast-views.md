# Cast · other views → `cast/views.js`, sheet `dev/cast-views.js`

Views that are not a profile. No `face`: parts with `mat` ('coat', 'cap', 'ear', 'nose', 'tongue' …), `marks` for eyes, nostrils, lips, toes. The build, the marks and the proportions of the same dog:
narrow head like a wedge, white blaze down the middle, cinnamon over ears and eyes and cheeks, small folded ears, deep narrow chest, legs that come down straight under it.
Needed soonest first:
- `front1`–`3`: galloping straight at us (stretched with the forefeet reaching towards us; landing on one; gathered, hind feet passing outside the forefeet), foreshortened: head and forefeet large, the arch of the back behind them.
  With jacket (`number`): from the front only its breast band and shoulders show; the figure does not. Give options `pose: { jacket: '#c8161d' }` for its colour (1 red, 2 blue '#2f6fb0', 3 white, 4 green '#1f7a56').
- `face`: her head from the front, level, large (about 120 units wide by 200 high, meant to fill the frame): eyes dark amber, wide-set, worried; long blaze; options `pose: { muzzle: 1, ears: 'back' | 'up', eyes: 0..1.2, lip: 0 | 1 (a lip lifted from the teeth), look: [-1..1, -1..1] }`.
- `pupFace`: the puppy's head from the front, same options (eyes 0 = shut).
- `Cast.eye = (g, paint, x, y, size, o)`: her eye filling the frame (size = its width in units): lids with short hairs, wet rim, amber iris with real structure, `pupil` 0..1, `lid` 0..1 (shut..open), `look` [x, y], `reflect(g, r)`: a function that
  paints what is mirrored, clipped to the eyeball in a circle of radius r with the lens's bend faked; `muzzle: 1` lays blurred wires across. In the manner of the three paints (strokes / airbrush / three flats and ink). Cheap per frame: keep the still parts with `Store.get`.
- `away1`–`3`: galloping away from us (haunches, tail, soles of the hind feet), for the pack that leaves.
- `top1`–`4`: from straight above, heading right: a long narrow lozenge with head and tail, legs reaching out and tucking in; used small (60–200 px long), so shapes must read; `pose: { jacket }` and `coat` work.
Use photographs of real greyhounds for the head (`p_Sighthound_head_jpg.jpg`, `p_Greyhound_Close_up_jpg.jpg`, `p_Greyhound_Racing_amk_jpg.jpg`, `p_US_Racing_Greyhound_jpg.jpg`, `p_Greyhound_running_LCCN96502978_jpg.jpg`).
