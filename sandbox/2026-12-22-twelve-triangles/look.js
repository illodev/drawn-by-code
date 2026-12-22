// The light of the whole film, by bar: one long evening. A section asks for nothing: the core
// lights every frame with Look.at(F.bar), so two sections that meet share the same minute.
const Look = (() => {
    // [bar, { sky (horizon → zenith), key, keyDir, ambUp, ambDn, haze, shadow, lamps 0..1 }]
    const D = EarlyCG.DEFAULTS, c = EarlyCG.rgb;
    const DUSK = { sky: D.sky.map(c), key: D.key, keyDir: D.keyDir, ambUp: D.ambUp, ambDn: D.ambDn, haze: c(D.haze), shadow: D.shadow, hazeFrom: D.hazeFrom, lamps: 0 };
    const KEYS = [[-30, DUSK], [130, DUSK]];
    const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], u)) : a + (b - a) * u);
    function at(bar) {
        let i = 0; while (i + 2 < KEYS.length && bar >= KEYS[i + 1][0]) i++;
        const [b0, a] = KEYS[i], [b1, b] = KEYS[i + 1]; let u = Math.min(1, Math.max(0, (bar - b0) / (b1 - b0))); u = u * u * (3 - 2 * u);
        return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
    }
    return { at, KEYS, DUSK };
})();
