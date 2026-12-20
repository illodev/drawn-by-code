// Builds the site for GitHub Pages into _site/: the pages from site/, and next to them the
// parts of the repo the live scenes and the films need, at the same paths as in the repo.
// In the repo the site reaches those files through ../ (open site/index.html from a server
// at the repo root); in _site they sit beside the pages, so ../ becomes ./
//   node site/build.mjs
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Version the assets together so repeat visits cannot mix two interfaces.
const programme = fs.readFileSync(path.join(ROOT, 'site/site.js'), 'utf8');
const hash = createHash('sha256').update(programme);
for (const name of ['site.css', 'whale.js']) hash.update(fs.readFileSync(path.join(ROOT, 'site', name)));
hash.update(fs.readFileSync(path.join(ROOT, 'labs/registry.js')));
const version = hash.digest('hex').slice(0, 12);
const OUT = path.join(ROOT, '_site');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const copy = (from, to = from) => {
    const src = path.join(ROOT, from), dst = path.join(OUT, to);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(src, dst, {
        recursive: true,
        // render output, review sheets and anything private stay out
        filter: (p) => !/(^|\/)(out|review|private|node_modules)(\/|$)/.test(path.relative(ROOT, p)) && !p.endsWith('.mp4') || from.endsWith('.mp4'),
    });
};

// the pages, with their repo-root references pointed at ./
for (const f of fs.readdirSync(path.join(ROOT, 'site'))) {
    if (f === 'build.mjs') continue;
    const src = path.join(ROOT, 'site', f);
    if (/\.(html|css|js)$/.test(f)) {
        let s = fs.readFileSync(src, 'utf8');
        if (f === 'index.html') s = s.replace(/"(\.\.\/labs\/registry\.js|site\.js|whale\.js|site\.css)"/g, `"$1?v=${version}"`);
        s = s.replace(/data-root="\.\.\/"/g, 'data-root="./"').replace(/url\('\.\.\/fonts\//g, "url('fonts/").replace(/(src|href)="\.\.\//g, '$1="./');
        fs.writeFileSync(path.join(OUT, f), s);
    } else copy(path.join('site', f), f);
}

// what a style's template loads when someone runs it live
copy('engine/core.js');
copy('fonts');
copy('styles');
copy('labs');

// the films (the player reads each from its experiment folder)
const films = programme.matchAll(/\['([a-z][\w-]*)', '(\d{4}-\d{2}-\d{2}-[\w-]+)'/g);
if (process.argv.includes('--remote-films')) {
    // A small standalone preview can stream the exact same cuts from Pages.
    const index = path.join(OUT, 'index.html');
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('data-root="./"', 'data-root="./" data-films="https://illodev.github.io/drawn-by-code/"'));
} else {
    for (const [, id, dir] of films) copy(`sandbox/${dir}/render/${id}.mp4`);
}

fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`_site: ${(size(OUT) / 1e6).toFixed(1)} MB`);
