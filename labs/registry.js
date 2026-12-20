// The only Labs code on the landing page. Keep experiments and meshes behind import().
window.Labs = (() => {
    const base = new URL('./', document.currentScript.src);
    const families = [
        {
            id: 'soma', name: 'SOMA', film: 'soma',
            description: 'Separate the heart, cut through its walls and follow red cells inside a vessel.',
            experiments: [
                {id: 'heart', title: 'The beating heart', times: [0, 17.65]},
                {id: 'flow', title: 'Inside a vessel', times: [17.65, 21.57]},
            ],
        },
        {
            id: 'angio', name: 'Angio', film: 'angio',
            description: 'Trace the retinal vessels and switch between amber and silver light.',
            experiments: [
                {id: 'retina', title: 'Retinal vessels', times: [0.85, 17]},
            ],
        },
    ];
    const route = (family, experiment = family.experiments[0]) => '#lab/' + family.id + '/' + experiment.id;
    function link(film, t) {
        const family = families.find(f => f.film === film);
        if (!family) return null;
        const frame = Math.floor(t * 24) / 24;
        const shot = family.experiments.find(e => e.times && frame >= e.times[0] && frame < e.times[1]);
        return shot ? route(family, shot) + '?at=' + Number(frame.toFixed(5)) : route(family);
    }
    let current;
    async function visit(root, hash, watch) {
        current?.abort();
        current = null;
        root.replaceChildren();
        const [path, query] = hash.slice(1).split('?');
        const [kind, id, key] = path.split('/');
        if (kind !== 'labs' && kind !== 'lab') return;
        const family = families.find(f => f.id === id);
        const experiment = family?.experiments.find(e => e.id === (key || family.experiments[0].id));
        const source = current = new AbortController();
        const {signal} = source;
        try {
            const viewer = await import(new URL('viewer.js', base));
            if (signal.aborted) return;
            if (!experiment) return viewer.gallery(root, families, route);
            await viewer.open({root, family, experiment, params: new URLSearchParams(query), route, watch, signal});
        } catch (error) {
            if (signal.aborted) return;
            console.error('Lab unavailable', error);
            source.abort();
            root.innerHTML = '<p>We couldn’t open this lab. <a href="#labs">Back to Labs</a></p>';
        }
    }
    return {link, visit};
})();
