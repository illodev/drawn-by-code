// Her answer on other nights: t = 0 gold · 1 white, rain · 2 red, dust, tired. The fraction of t × 2 is the beat.
Film.page = (g, t, env) => { const n = Math.floor(t + 1e-6), b = (t - n) * 2.5; Film.shared.looks(g, env, b, 71 + t, [{}, { sky: { disc: 'white' }, weather: 'rain' }, { sky: { disc: 'red' }, weather: 'dust', tired: 0.6 }][n]); };
