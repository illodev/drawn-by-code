// The other dogs' coats, seen from every side: the same dog must read as the same dog. t = 0: airbrush · 1: cel
Film.page = (g, t, env) => {
    const p = t < 1 ? 'deco' : 'cel'; g.fillStyle = p === 'deco' ? '#1a2c58' : '#4a3a5e'; g.fillRect(0, 0, 1600, 900);
    ['brindle', 'black', 'blue'].forEach((coat, i) => {
        const y = 290 + 290 * i, n = { brindle: 3, black: 2, blue: 4 }[coat];
        Cast.put(g, Cast.dog(p, 'strike', { k: 1.4, number: n, muzzle: 1, coat }), 250, y, 1.2); Cast.put(g, Cast.dog(p, 'stand', { k: 1.4, coat }), 590, y, 1.1);
        ['front1', 'front2'].forEach((d, j) => Cast.put(g, Cast.dog(p, d, { k: 1.4, pose: { coat, muzzle: 1, ...(j ? {} : { jacket: '#efe6d2' }) } }), 830 + 140 * j, y, 1.25));
        Cast.put(g, Cast.dog(p, 'away1', { k: 1.4, pose: { coat } }), 1110, y, 1.0); Cast.put(g, Cast.dog(p, 'top1', { k: 1, pose: { coat } }), 1290, y - 190, 0.8);
        Cast.put(g, Cast.dog(p, 'face', { k: 1.4, pose: { coat } }), 1480, y, 1.1);
    });
};
