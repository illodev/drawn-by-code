// Describes every frame of the film without painting it and checks what no eye would catch:
//   - every section covers its bars, with no gap and no overlap, and no frame throws or is NaN
//   - Tris is drawn with exactly the triangles the score gives her, whole, in every frame
//   - the ledger closes: her + the town + what is in the air + the case = always the same
//   - nobody sinks into the ground; the camera is above it and never jumps inside a shot
//   node …/tools/check-film.mjs [--from bar] [--to bar] [--every n] [--only section]
// Runs in parallel (one process per core) unless --one.
import { spawn } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { load, env } from './load.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const only = arg('only'), step = Number(arg('every', 1)), W = load(only ? [only] : undefined), { Film, Song, Score, EarlyCG } = W, V = EarlyCG.V;
const mine = only ? Film.SEGS.find((s) => s.id === only) : null; if (only && !mine) { console.error(`no section «${only}»`); process.exit(1); }
const t0 = Film.T0(Number(arg('from', mine?.from ?? -99))), t1 = Math.min(Song.length, Film.T0(Number(arg('to', mine?.to ?? 999))));
const f0 = Math.round(t0 * 24), f1 = Math.min(Math.round(t1 * 24), Math.floor(Song.length * 24));
if (!process.argv.includes('--one') && f1 - f0 > 400) {
    const n = Math.max(1, os.cpus().length - 1), size = Math.ceil((f1 - f0) / n), me = fileURLToPath(import.meta.url), bar = (f) => String(Song.at(f / 24) / 4 + 1e-6);
    let bad = 0; const outs = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok) => { const a = [me, '--one', '--f0', String(f0 + i * size), '--f1', String(Math.min(f1, f0 + (i + 1) * size)), '--every', String(step), ...(only ? ['--only', only] : [])]; const p = spawn(process.execPath, a); let o = ''; p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (o += d)); p.on('close', (c) => { if (c) bad++; ok(o); }); })));
    console.log(outs.join('').trim()); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
}
const a = Number(arg('f0', f0)), b = Number(arg('f1', f1)), errs = new Map(); let n = 0, prev = null, worst = 0; const blind = new Map();
const err = (k, f, m) => { const e = errs.get(k) ?? { n: 0, f, m }; e.n++; errs.set(k, e); };
if (a === f0) { const S = Film.SEGS; for (let i = 0; i + 1 < S.length; i++) if (Math.abs(S[i].to - S[i + 1].from) > 1e-6) err('gap ' + S[i].id, 0, `${S[i].id} ends at bar ${S[i].to} and ${S[i + 1].id} starts at ${S[i + 1].from}`); }
for (let f = a; f < b; f += step) {
    const t = f / 24; if (only && Film.find && Film.find(t).id !== only) continue;
    let F; try { F = Film.describe(t, env); } catch (e) { err('throws: ' + e.message.slice(0, 120), f, e.stack.split('\n').slice(0, 3).join(' | ')); prev = null; continue; }
    n++;
    for (const k of ['live', 'people', 'loose', 'air']) { const d = F[k].d; let bad = false; for (let i = 0; i < F[k].n * EarlyCG.ST * 3; i += 5) if (!Number.isFinite(d[i])) { bad = true; break; } if (bad) err(`${F.id}: NaN in ${k}`, f, F.name); }
    if ([...F.cam.eye, ...F.cam.at, F.cam.fov].some((v) => !Number.isFinite(v))) err(F.id + ': NaN in the camera', f, F.name);
    if (F.cam.eye[1] < 0.05 && !F.under) err(F.id + ': camera under the ground', f, F.name);
    if (F.her !== null && F.her !== Score.count(t)) err(`${F.id}: Tris drawn with ${F.her - Score.count(t) > 0 ? 'more' : 'fewer'} triangles than the score says`, f, `${F.her} ≠ ${Score.count(t)} in «${F.name}»`);
    if (F.her === null) blind.set(F.id, (blind.get(F.id) ?? 0) + 1); // nobody said how many of hers were drawn
    const L = Score.ledger(t); if (L.total !== Score.TOTAL) err('ledger does not close', f, JSON.stringify(L)); if (L.purse < 0) err('the case owes triangles', f, JSON.stringify(L));
    if (prev && prev.id === F.id && prev.i === F.i && step === 1) { const d = V.len(V.sub(F.cam.eye, prev.cam.eye)) / Math.max(1, V.len(V.sub(F.cam.at, F.cam.eye))); worst = Math.max(worst, d); if (d > 0.35 && !F.jump) err(`${F.id}: the camera jumps inside «${F.name}»`, f, d.toFixed(2)); }
    prev = F;
}
for (const [k, e] of errs) console.log(`${k} · ${e.n} frames, first at ${(e.f / 24).toFixed(3)} s (bar ${(Song.at(e.f / 24) / 4).toFixed(2)}) · ${e.m}`);
if (blind.size) console.log('note: her count not checked in ' + [...blind].map(([k, v]) => `${k} (${v} frames)`).join(', '));
console.log(`${n} frames described (${(a / 24).toFixed(1)}–${(b / 24).toFixed(1)} s)`); if (process.argv.includes('--one') === false) console.log(errs.size ? 'FAIL' : 'PASS');
process.exit(errs.size ? 1 : 0);
