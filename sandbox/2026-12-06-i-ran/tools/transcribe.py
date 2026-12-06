"""Word times of the sung lines (step 2 of the clock in song.js), with a local speech model: no
paid service. Section by section, each cut on its own bars and prompted with its own words, so
a 30 s window never drifts. Writes private/words-sections.json.

    ffmpeg -i private/song.mp3 -ac 1 -ar 16000 -f f32le private/mono16k.f32
    python3 tools/transcribe.py          # needs faster-whisper; from the experiment's folder
"""
import sys, json
import numpy as np
from faster_whisper import WhisperModel
audio = np.fromfile('private/mono16k.f32', dtype=np.float32)
model = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
BEAT = 60 / 145.71; OFF = 0.031
bar = lambda n: OFF + n * 4 * BEAT
# [[name, bar from, bar to, the section's words as a prompt], …]: the lyric is third-party and stays private
SECT = json.load(open('private/lyrics.json'))
out = {}
for name, a, b, prompt in SECT:
    t0, t1 = bar(a), bar(b)
    clip = audio[int(t0 * 16000):int(t1 * 16000)]
    segs, _ = model.transcribe(clip, language='en', word_timestamps=True, initial_prompt=prompt, condition_on_previous_text=False, beam_size=5, vad_filter=False)
    ws = []
    for s in segs:
        for w in (s.words or []):
            ws.append([w.word.strip(), round(w.start + t0, 2), round(w.end + t0, 2), round(w.probability, 2)])
    out[name] = ws
    print(name, flush=True)
    for w in ws:
        bb = (w[1] - OFF) / (4 * BEAT)
        print('   %-12s %7.2f %7.2f  bar %6.2f  p %.2f' % (w[0], w[1], w[2], bb, w[3]), flush=True)
json.dump(out, open('private/words-sections.json', 'w'), indent=1)
