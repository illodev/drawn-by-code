// i-ran · dev · akane-solo: what the solo's blocks wait for that is not drawn yet, so that her
// views can be seen in their shots (a dev scene only; the film never shows these). Riku's
// missing poses draw nothing; the cast agents replace them.
(() => {
    const G = (n) => { try { return eval(`typeof ${n} !== 'undefined' ? ${n} : null`); } catch (e) { return null; } };
    const R = G('RikuFig');
    if (R) for (const k of ['kneel', 'lean', 'sit', 'stand']) {
        // (missing: nothing; there but failing in a shot it is not ready for: nothing, logged once)
        const f = R[k];
        let said = false;
        R[k] = typeof f !== 'function' ? () => null : (...a) => { try { return f(...a); } catch (e) { if (!said) console.warn('RikuFig.' + k, e.message); said = true; return null; } };
    }
    if (R) R.__stubs = true;
})();
