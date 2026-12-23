# Un año más · sound

The score is «Campana sobre campana», arranged and played by code: 96 BPM, G major, 40.0 s. No
samples, no services, no sound effects outside the score: the wood that falls on every photograph
is the arrangement's own percussion.

**Nobody has listened to it.** Everything below was measured, and numbers do not judge timbre or
charm. Listen to it before showing it.

## Regenerate

```bash
node sandbox/2026-12-22-un-ano-mas/music.mjs    # ~12 s → out/music.wav, out/music-hits.json (--stems: one wav per instrument)
node sandbox/2026-12-22-un-ano-mas/sound.mjs    # ~4 s  → out/mix.wav, out/wave.png and the measurements
```

Deterministic: two runs give the same bytes. The `.wav` files are not committed.

- `film.json`: the only source of timing. Every photograph's wood, the bell, the garland, the two
  «1», the stop, the knocks, the clock and the refrain are placed from it, so moving one there and
  running both scripts moves the sound with it. The tune can be moved but not stretched: `music.mjs`
  warns if the distance between two moments stops fitting its phrase.
- `music.mjs`: the score, with every gain in one table (`DESK`) at the top. A running `seed` gives
  every note its own hand: a note added later should bring its own (`seed:`), or everybody who plays
  after it changes.
- `synth.mjs`: the instruments, the room, the file writer. `sound.mjs`: the master and the report.
- `out/music-hits.json`: the second of every photograph, bulb and named moment, for the picture.

## The melody

A traditional Andalusian Christmas carol, anonymous, in the public domain. The verse (`VERSE`), the
refrain (`REFRAIN`) and its second voice, a third or a sixth below (`REFRAIN2`), are written out as
notes at the top of `music.mjs`. The harmony and the arrangement are ours. No recording was used.
All 40 notes of the verse and the refrain agree, in pitch and in place, with a published
transcription (the MIDI file of flutetunes.com); three long notes of the refrain are held a little
longer here. The second voice is not in it and has been compared with nothing.

## The idea

One note is withheld all the way through: **home**. Until the first «1» everything hangs from D, and
the last bulb of the garland leaves an F♯, one step under G. The first G in the bass is 1992. Then
the film takes G away twice:

- At 13 the tune is about to end («B A… B A…») and the G does not come. It arrives with 18, on the
  last of five knocks that come down the stairs: D C B A **G**.
- In the empty years a felt piano remembers the first line, slower each time, and stops on F♯.
  Six and a half beats later (42) the red «1» comes back and gives it its G.

Three things return exactly as they were, with the same seeds and the same instants: the four open
guitar notes of the start (beats 2 and 38), the eight teeth of the garland (4 and 40) and the first
line of the carol on the box, with its guitar (8 and 42). Only the strings under the second one are
new.

## Form

| Beats | What | LUFS |
|---|---|---|
| 0–1 | silence, the white page | none |
| 1–4 | one bell (D5); from 1.5 a chord heard backwards and two low strings; from 2, four rising guitar notes, D A D A | −24 |
| 4–5.75 | the garland: eight teeth of the box, one per bulb, D E G A B D E F♯ | −18 |
| 5.75–8 | nine small dry woods, all different, one per photograph; from 6 the guitar finds D7 | −22 |
| 8–14 | verse, line 1: music box over a soft guitar. 8.5: two low strings swell and go, the candle; one holds G, the other leans from B up to C with the harmony and comes back | −15 |
| 14–23 | bass and shaker come in under the last note of the line, then lead guitar with line 2. A wood block per photograph that climbs with the number, A4 to A6, like pencil marks on a door frame. 17: a small bell. 20: a big wood, and two slides on the board, one to each side. 22.5: the last A of the tune becomes a finger that slides down the string | −13 to −16 |
| 23–26 | a hand on the strings, dead stop. One muted pluck at 24.5 | −32, −50 |
| 26–30 | knocks on 26, 26.45, 26.9, 27.35, 27.8 with the end of the tune; full G; at 28.4 an inner voice leans (C over G) and at 29 it comes back to B. Only then the box starts to ask for the refrain: B at 29, D at 29.5, half a beat before the flames go out | −14 |
| 30–32 | the band lets go, one breath of air | −26, −37 |
| 32–37 | a clock: once a beat while 2010 stays (two of those ticks softer, with no photograph), then a tick per photograph, every quarter of a beat from 34.75; felt piano G · G G · G · F♯ over E, C, A, D in one or two cellos | −22 to −28 |
| 37 | 2020: the clock alone; the piano and the echo of the room are gone 0.01 s before it, and only a trace of room tone (−58) stays | −30 |
| 38–40 | the clock again, five quick ticks (2021 to 2025), under the four guitar notes of the start, from far away | −31, −23 |
| 40–42 | the garland again, on a pedal of strings | −17 |
| 42–48 | verse, line 1 again, with string quartet and a soft bass. 47: everybody breathes in | −14 |
| 48–52 | the refrain. Its first note is the last note of the verse line. Two strummed guitars, second voice as it is sung at home, cajón, castanets, tambourine, an anís bottle and a spoon, a small peal of bells | −11 / −10 |
| 52–56 | the table is cleared: no percussion after 54, one guitar, fewer strings | −14 / −15 |
| 56–60.6 | the box finishes the last line alone and runs down (4 beats of tune in 4.6 of film). Under D C B A it goes in tenths, B A G F♯, and the F♯ is stopped as the last G lands | −17 / −19 |
| 60.6–64 | last G with one bell and a low guitar chord; the ring fades to zero at 40.0 s | −18, −40, −64 |

## Instruments

| | how it is made |
|---|---|
| Music box | a steel tooth: fundamental in two planes a hair apart, weak harmonics, bending modes at about 6× and 16× for a tenth of a second (the tink), the board under the comb, the air brake turning quietly |
| Nylon guitar | string loops excited by one period of a real pluck, rounded by the finger, two polarisations, 16 body resonances; also the slide, the muted pluck and the hand on the strings |
| Bass | the same, pizzicato, with a double-bass body |
| Strings | 4–6 players per part, each with their own tuning, late vibrato, attack and seat, through the resonances of a violin box |
| Felt piano | 14 inharmonic partials × 3 strings, hammer thud, damper |
| Bells | tuned with a **major** tierce, so that they are at home in G major |
| Wood | hollow blocks, pressed veneer, claves, castanets, cajón, a clock in a wooden case; the shaker is a pencil on wood |
| Tambourine and anís bottle | only in the refrain; the bottle is thirteen ridges of glass under a spoon, kept low |
| Room | 1.65 s, wood-panelled |

## Measured (23 December 2026)

- `out/mix.wav`: 48 kHz, 24-bit stereo, exactly 40.000 s (1 920 000 samples), −15.0 LUFS integrated,
  −1.3 dBTP, LRA 11.9. The limiter works at most 3.4 dB and over 1 dB during 0.76 s in all.
- Loudness per second (LUFS, second 0 to 39): −28 −25 −19 −19 −24 −15 −15 −15 −16 −17 −13 −13 −12
  −14 −16 −35 −15 −13 −17 −36 −22 −23 −27 −29 −23 −17 −15 −15 −13 −14 −11 −10 −11 −15 −16 −16 −19
  −17 −21 −48. The two dips are the joke (second 15) and the flames going out (second 19).
- Onset of every photograph's sound in the finished mix, against `film.json`: within 1 ms, except
  the 10 (−4 ms) and the 14 (−5 ms), where a player comes in a hair before the wood.
- Wood against the music around it (loudest 100 ms): 9 dB under to 2.8 dB over (flicks 1 and 9, 9
  and 14 dB under, share their window with the garland and with the first 1; the 8 is 10 under). The
  clock is 8 to 14 dB over at 36.5, 37 and 37.5, where it is all there is.
- The box at 4 and at 40 is the same sample for sample; at 8 and 42 it differs by −28 dB, the
  garland's last teeth still ringing the second time.
- Tuning at 48 kHz: box within ±2 cents, guitar within 1, wood blocks 3 sharp.
- Harmony: every pair of notes that sound together was listed from the score, and the doubtful ones
  measured pitch by pitch on the stems. The semitones, major sevenths and minor ninths that remain
  are passing or neighbouring notes of the tune and the garland, the lean at 28.4, or the tail of a
  note already let go. Under the last chord only the
  room still remembers the F♯, 23 dB below the G.
- The last half second peaks at −50.8 dBFS and the last sample is 0.
- No narrow band over 2 kHz holds 40 % of the energy (no whistle), no click away from a written note,
  no DC. Left/right correlation 0.84, side 10.5 dB under mid: it survives a phone in mono.
