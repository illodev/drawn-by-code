// What has been painted once is kept: in memory for the page, and on disk (out/store, not
// committed) for the next page. A name carries a hash of the drawing or of the code that
// painted it, so an old picture is never taken for a new one. tools/shot.mjs saves what a page
// painted for the first time.
const Store = (() => {
    const mem = new Map(), disk = new Map(), fresh = new Map(), used = new Set(), DIR = '../sandbox/2026-12-24-greyhound/out/store/';
    const hash = (s) => Motion.hashStr(s).toString(36);
    // scopes: the first word of the names this page needs ('gouache', 'deco', 'cel', 'a', 'b1', …)
    async function load(scopes, index = 'index.json') {
        const names = await fetch(DIR + index).then((r) => (r.ok ? r.json() : [])).catch(() => []);
        await Promise.all(names.filter((n) => scopes.some((s) => n.startsWith(s + '-'))).map((n) => new Promise((ok) => { const i = new Image(); i.onload = () => { disk.set(n, i); ok(); }; i.onerror = ok; i.src = DIR + n + '.png'; })));
    }
    function get(name, make) {
        used.add(name);
        if (mem.has(name)) return mem.get(name);
        let c = disk.get(name);
        if (!c) { c = make(); fresh.set(name, c); }
        mem.set(name, c); return c;
    }
    // A painted layer: plate(scope, name, env, box, paint(g, k)[, extra]) → { c, x, y, w, h }; box in the
    // shot's units; `extra` is anything the picture depends on that is not in paint's own code.
    function plate(scope, name, env, [x, y, w, h], paint, extra = '') {
        const k = env.k, c = get(`${scope}-${name}-${hash(paint.toString() + extra + [x, y, w, h, k])}`, () => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, -x * k, -y * k); return paint(g, k) ?? c; });
        return { c, x, y, w, h };
    }
    const show = (g, p, dx = 0, dy = 0) => g.drawImage(p.c, p.x + dx, p.y + dy, p.w, p.h);
    return { load, get, plate, show, hash, fresh, used };
})();
