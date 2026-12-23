# Renders plates by name (plates.json): python batch.py names|all [--scale .3] [--spp 24] [--dir out/plates] [--part i/n] [--threads 1] [--claim]
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); EXP = os.path.dirname(HERE); P = json.load(open(os.path.join(EXP, 'plates.json')))
opt = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
names = list(P) if sys.argv[1] == 'all' else [n for q in sys.argv[1].split(',') for n in (P if q == '*' else [q])]
i, n = map(int, opt('--part', '0/1').split('/')); d = os.path.join(EXP, opt('--dir', 'out/plates')); os.makedirs(d, exist_ok=True); sc = opt('--scale', 1.0)
for name in names[i::n]:
    out = os.path.join(d, name + '.npz')
    if os.path.exists(out) and '--force' not in sys.argv: continue
    if '--claim' in sys.argv:                                              # several processes over one list: the first to make the mark takes it
        try: os.close(os.open(out + '.claim', os.O_CREAT | os.O_EXCL))
        except FileExistsError: continue
    p = dict(P[name]); p['scale'] = p.get('scale', 1) * sc
    r = subprocess.run([sys.executable, os.path.join(HERE, 'plate.py'), json.dumps(p), out, str(p.get('spp', opt('--spp', 24)) if sc == 1 else opt('--spp', 24)), str(opt('--threads', 1))], capture_output=True, text=True)
    print(name, [l for l in r.stdout.splitlines() if 'render,' in l] or r.stderr[-800:], flush=True)
