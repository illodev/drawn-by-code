// The light of the whole film, by bar: one long evening, from the last gold of the sun to the
// plum it all goes out in. A section asks for nothing: the core lights every frame with
// Look.at(F.bar), so two sections that meet share the same minute. F.style changes it only for a
// reason written in the script (the void of the opening, the haze of a long lens).
//   Look.at(bar)       everything the renderer needs
// The sun changes sides for bars 87 to 108: haul 4 and the bench are the only part of the film
// that looks towards -x, and without it every face there would be in the shade.
//   Look.night(u)      0 dusk .. 1 plum: for whoever puts the lights out by hand
const Look = (() => {
    const D = EarlyCG.DEFAULTS, c = EarlyCG.rgb;
    const L = (sky, key, keyDir, ambUp, ambDn, haze, shadow, hazeFrom = D.hazeFrom) => ({ sky: sky.map(c), key, keyDir, ambUp, ambDn, haze: c(haze), shadow, hazeFrom });
    // the approved light of the style test is the middle of the evening
    const DUSK = L(D.sky, D.key, D.keyDir, D.ambUp, D.ambDn, D.haze, D.shadow);
    const GOLD = L(['#ffcf9c', '#f3a783', '#a487a6', '#3f6c86'], [0.86, 0.77, 0.58], [-0.46, 0.68, 0.76], [0.52, 0.5, 0.54], [0.4, 0.39, 0.45], '#e3ab8e', [0.46, 0.5, 0.6]);
    const LATE = L(['#f39d80', '#d97a80', '#785a87', '#25395d'], [0.78, 0.64, 0.55], [-0.56, 0.55, 0.78], [0.47, 0.45, 0.55], [0.36, 0.35, 0.46], '#c98389', [0.4, 0.42, 0.58]);
    const LAST = L(['#ee8c76', '#bd647c', '#5d4579', '#1b294b'], [0.92, 0.62, 0.5], [-0.6, 0.5, 0.78], [0.42, 0.38, 0.54], [0.31, 0.29, 0.44], '#b06d80', [0.37, 0.38, 0.55]);
    const PLUM = L(['#2a1c34', '#24182f', '#1d1429', '#150f20'], [0.02, 0.015, 0.03], [-0.6, 0.5, 0.78], [0.115, 0.08, 0.15], [0.09, 0.065, 0.125], '#24182f', [0.8, 0.8, 0.86]);
    const KEYS = [[-16, GOLD], [8, GOLD], [33, DUSK], [61, DUSK], [87, LATE], [112, LATE], [121, LAST], [126.5, LAST], [127.75, PLUM], [130, PLUM]];
    const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], u)) : a + (b - a) * u), ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    const blend = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
    function at(bar) {
        let i = 0; while (i + 2 < KEYS.length && bar >= KEYS[i + 1][0]) i++;
        const [b0, a] = KEYS[i], [b1, b] = KEYS[i + 1], L = blend(a, b, ease((bar - b0) / (b1 - b0)));
        if (bar >= 87 && bar < 108) L.keyDir = [-L.keyDir[0], L.keyDir[1], L.keyDir[2]]; return L;
    }
    return { at, night: (u) => blend(LAST, PLUM, ease(u)), KEYS, GOLD, DUSK, LATE, LAST, PLUM, blend };
})();
