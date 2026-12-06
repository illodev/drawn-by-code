"""Writes the measured part of song.js (between SONG:BEGIN and SONG:END) from the private
measurements of the track: private/bargrid.json (every bar's downbeat, from tools/beats.py) and
private/words-sections.json (word times, from tools/transcribe.py). The words themselves stay
out of the repo: only times and cue names of our own.

    python3 -I tools/make-song.py
"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
grid = json.load(open(os.path.join(ROOT, 'private', 'bargrid.json')))
words = json.load(open(os.path.join(ROOT, 'private', 'words-sections.json')))
first, bars = grid['first'], grid['bars']

def find(section, word, nth=0):
    """Start of the nth occurrence of a word in a section."""
    hits = [w for w in words[section] if re.sub(r'[^a-z\']', '', w[0].lower()) == word]
    return hits[nth][1]

def end(section, word, nth=0):
    hits = [w for w in words[section] if re.sub(r'[^a-z\']', '', w[0].lower()) == word]
    return hits[nth][2]

# Every sung line: [cue name, first sound, end of its last word, the bar its held last note
# rings to]. Names are ours (what the line calls for on screen), never the lyric.
L = []
def line(name, sec, w0, w1, n0=0, n1=0, start=None, ring=None):
    a = start if start is not None else find(sec, w0, n0)
    L.append([name, round(a, 2), round(end(sec, w1, n1), 2), ring])
# verse 1
line('avenue', 'verse1a', 'walk', 'avenue', start=find('verse1a', 'walk') - 0.2)
line('girl', 'verse1a', 'never', 'you', start=find('verse1a', 'never') - 0.25, ring=61.9)
line('girl-echo', 'verse1a', 'meet', 'you', n0=1, n1=1, start=find('verse1a', 'a', 1) - 0.25, ring=63.9)
line('hair-eyes', 'verse1b', 'auburn', 'eyes', start=find('verse1b', 'auburn') - 0.2)
line('hypnotize', 'verse1b', 'kind', 'through', start=find('verse1b', 'kind') - 0.2, ring=69.9)
line('hypnotize-echo', 'verse1b', 'hypnotize', 'through', n0=1, n1=1, ring=71.9)
# chorus 1
line('ran', 'chorus1', 'and', 'ran', ring=73.4)
line('far-away', 'chorus1', 'i', 'away', n0=1, ring=75.6)
line('ran-again', 'chorus1', 'just', 'ran', n1=2, start=find('chorus1', 'just') - 0.45, ring=77.4)
line('night-day', 'chorus1', 'i', 'day', n0=3, ring=79.5)
line('no-escape', 'chorus1', 'couldn\'t', 'away', n1=1, start=find('chorus1', 'couldn\'t') - 0.3, ring=80.9)
# verse 2
line('cloud', 'verse2a', 'cloud', 'head', start=find('verse2a', 'cloud') - 0.15)
line('beam', 'verse2a', 'beam', 'you', start=find('verse2a', 'beam') - 0.2, ring=93.9)
line('beam-echo', 'verse2a', 'shining', 'you', n0=1, n1=1, ring=95.9)
line('nearer', 'verse2b', 'cloud', 'still', start=find('verse2b', 'cloud') - 0.15)
line('aurora', 'verse2b', 'aurora', 'view', ring=101.9)
line('aurora-echo', 'verse2b', 'aurora', 'view', n0=1, n1=1, ring=103.9)
# chorus 2
line('ran', 'chorus2', 'and', 'ran', ring=105.4)
line('far-away', 'chorus2', 'i', 'away', n0=1, ring=107.6)
line('ran-again', 'chorus2', 'just', 'ran', n1=2, start=find('chorus2', 'just') - 0.45, ring=109.4)
line('night-day', 'chorus2', 'i', 'day', n0=3, ring=111.5)
line('no-escape', 'chorus2', 'couldn\'t', 'away', n1=1, start=find('chorus2', 'couldn\'t') - 0.3, ring=112.9)
# verse 3 (its first line was heard by a whole-song pass only: 219.33–221.3)
L.append(['hand', 219.33, 221.3, None])
line('vanishing', 'verse3a', 'disappearing', 'view', start=221.9, ring=137.9)
line('vanishing-echo', 'verse3a', 'disappearing', 'view', n0=1, n1=1, start=find('verse3a', 'disappearing', 1) + 0.5, ring=139.9)
line('hand-again', 'verse3b', 'out', 'again', start=find('verse3b', 'out') - 0.15)
line('floating', 'verse3b', 'floating', 'you', start=find('verse3b', 'floating') - 0.3, ring=145.9)
line('floating-echo', 'verse3b', 'beam', 'you', n0=1, n1=1, start=find('verse3b', 'beam', 1) - 0.3, ring=147.9)
# chorus 3, twice
line('ran', 'chorus3a', 'and', 'ran', ring=149.4)
line('far-away', 'chorus3a', 'i', 'away', n0=1, ring=151.6)
line('ran-again', 'chorus3a', 'just', 'ran', n1=2, start=find('chorus3a', 'just') - 0.45, ring=153.4)
line('night-day', 'chorus3a', 'i', 'day', n0=3, ring=155.6)
line('ran', 'chorus3b', 'and', 'ran', ring=157.4)
line('far-away', 'chorus3b', 'i', 'away', n0=1, ring=159.6)
line('ran-again', 'chorus3b', 'just', 'ran', n1=2, start=find('chorus3b', 'just') - 0.45, ring=161.4)
line('no-escape', 'chorus3b', 'couldn\'t', 'away', n1=1, start=find('chorus3b', 'couldn\'t') - 0.3, ring=163.9)

# single words the picture is hit on: [name, second]
W = [
    ['walk', find('verse1a', 'walk')], ['avenue', find('verse1a', 'avenue')], ['girl', find('verse1a', 'girl')],
    ['hair', find('verse1b', 'auburn')], ['eyes', find('verse1b', 'eyes')], ['eyes-2', find('verse1b', 'eyes', 1)],
    ['hypnotize', find('verse1b', 'hypnotize')], ['hypnotize-2', find('verse1b', 'hypnotize', 1)],
    ['cloud', find('verse2a', 'cloud')], ['head', find('verse2a', 'head')], ['beam', find('verse2a', 'beam')],
    ['shining', find('verse2a', 'shining')], ['nearer', find('verse2b', 'nearer')],
    ['aurora', find('verse2b', 'aurora')], ['borealis', find('verse2b', 'borealis')], ['aurora-2', find('verse2b', 'aurora', 1)],
    ['hand', 219.6], ['face', 220.9], ['vanishing', find('verse3a', 'disappearing')],
    ['hand-2', find('verse3b', 'hand')], ['again', find('verse3b', 'again')], ['floating', find('verse3b', 'floating')],
    ['light', find('verse3b', 'light')], ['light-2', find('verse3b', 'light', 1)],
]
def fmt(rows): return '[' + ', '.join('[' + ', '.join(json.dumps(v) for v in r) + ']' for r in rows) + ']'
block = (
    '    // SONG:BEGIN (generated by tools/make-song.py from private measurements of the track)\n'
    f'    const FIRST_BAR = {first};\n'
    f'    const BARS = {json.dumps(bars)};\n'
    f'    const LINES = {fmt(L)};\n'
    f'    const WORDS = {fmt([[n, round(t, 2)] for n, t in W])};\n'
    '    // SONG:END\n')
p = os.path.join(ROOT, 'song.js')
src = open(p).read()
src = re.sub(r'    // SONG:BEGIN.*?// SONG:END\n', lambda m: block, src, flags=re.S)
open(p, 'w').write(src)
print('lines', len(L), 'words', len(W), 'bars', len(bars))
for r in L: print(' ', r)
