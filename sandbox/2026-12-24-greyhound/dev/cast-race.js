// The four of the race and the other coats, in the three paints: t = 0, 1, 2.
Film.page = (g, t, env) => {
    const n = Math.floor(t), paint = ['gouache', 'deco', 'cel'][n % 3], L = [['flight', { number: 1 }], ['strike', { number: 2, coat: 'black' }], ['reach', { number: 3, coat: 'brindle' }], ['launch', { number: 4, coat: 'blue' }], ['strike', { coat: 'fawn' }], ['reach', { coat: 'red' }]];
    g.fillStyle = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }[paint]; g.fillRect(0, 0, 1600, 900);
    L.forEach(([p, o], i) => Cast.put(g, Cast.dog(paint, p, { k: 1.25, muzzle: 1, ...o }), 270 + (i % 3) * 530, 400 + Math.floor(i / 3) * 440, 1.25));
};
