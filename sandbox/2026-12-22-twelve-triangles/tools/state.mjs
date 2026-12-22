// The film at a bar, in words: what everything is made of and what is changing hands.
//   node …/tools/state.mjs 43 [55 87 …]
import { load } from './load.mjs';
const { Score, Song, Folk, Film, Tris } = load([]);
for (const b of process.argv.slice(2).map(Number)) {
    const t = Film.T0(b) + 1e-3, H = Score.her(t), L = Score.ledger(t), q = (Q) => Object.entries(Q).map(([k, v]) => `${k} ${typeof v === 'number' ? +v.toFixed(2) : v}`).join(' · ');
    console.log(`\n── bar ${b} · ${t.toFixed(2)} s · beat ${Song.at(t).toFixed(1)} · frame ${Math.round(t * 24)} ──`);
    console.log(`Tris ${Score.count(t)}: ${q(H.Q)}${H.deals.length ? '\n  under way: ' + H.deals.map((d) => `${d.id} (${d.part} ${d.a}→${d.b}, ${d.n})`).join(', ') : ''}`);
    console.log(`chip: ${Score.chip(t)} · heap ${L.purse} · ball ${Score.n('ball', t)} · hill ${Score.n('hill', t)} · name ${Score.n('name', t)} · Purl ${Score.n('purl', t)} · well ${Score.well(b).toFixed(2)} m · plaza ${L.plaza} · people ${L.people} · total ${L.total}`);
    const by = {}; for (const n of Object.keys(Score.town)) (by[Score.thing(n, t)] ??= []).push(n); console.log('plaza: ' + Object.entries(by).map(([k, v]) => `at ${k}: ${v.join(' ')}`).join(' | '));
    const pp = {}; for (const n of Object.keys(Score.FOLK)) (pp[q(Score.folk(n, t))] ??= []).push(`${n} (${Folk.size(n, Score.folk(n, t))})`); for (const [k, v] of Object.entries(pp)) console.log(`${v.join(', ')}\n    ${k}`);
}
