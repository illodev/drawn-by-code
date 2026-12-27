// Board: the finish of the flight. In an animated film of the eighties two hands make a picture: a background painter, in poster colour on board, and whoever inks and paints the cels laid
// over it. What gave the drawing away as a model was that the place had the grain of photographs: every brick, every plank with its own shading. A background painter does this instead:
//  1. THE PLACE IS SHAPES: flat patches of mixed colour, a hard edge on one side, detail only where the eye goes. No texture, no line.
//  2. IT IS PITCHED DARKER AND CALMER than the cels, in the colours of the light (violet night, orange fire), so that whoever moves stands out as if lit from the front.
//  3. THE CELS ARE CLEAN: flat colour, a sure ink line, fat where the weight is.
//  4. FIRE IS LIGHT THROUGH THE FILM: it was exposed from behind, so it burns the frame and bleeds a warm halo over what is next to it, line and all.
//
// Board.paint(px, w, h, { mask, calm, glow }): in place, RGBA bytes, pure. mask: 0 … 255 for each pixel, what is a cel.
const Board = (() => {
    const { min, max, round, pow } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    function paint(px, w, h, o = {}) {
        const s = w / 1600, N = w * h, t = new Float32Array(N), R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), M = o.mask, fire = new Float32Array(N), calm = o.calm ?? 1, punch = o.punch ?? 1;
        for (let i = 0, p = 0; i < N; i++, p += 4) { const r = R[i] = px[p] / 255, g = G[i] = px[p + 1] / 255, b = B[i] = px[p + 2] / 255; fire[i] = smooth(0.72, 0.95, r) * smooth(0.25, 0.5, r - b) * smooth(0.28, 0.5, g); }
        // the patches: twice through half-closed eyes, the second time finer, so that edges come back clean
        let q = Oil.squint(R, G, B, w, h, max(2, round(5 * s))); q = Oil.squint(q[0], q[1], q[2], w, h, max(2, round(3.4 * s)));
        // the halo of what was lit from behind
        const hr = new Float32Array(N), hg = new Float32Array(N), hb = new Float32Array(N); for (let i = 0; i < N; i++) { hr[i] = R[i] * fire[i]; hg[i] = G[i] * fire[i]; hb[i] = B[i] * fire[i]; } for (const a of [hr, hg, hb]) Oil.blur(a, w, h, 15 * s, t);
        const gl = (o.glow ?? 0.55);
        for (let i = 0, p = 0; i < N; i++, p += 4) {
            const m = max(M ? M[i] / 255 : 0, fire[i]); let r = q[0][i], g = q[1][i], b = q[2][i]; const l = 0.3 * r + 0.59 * g + 0.11 * b, k = smooth(0.05, 0.6, l), d = 1 - 0.20 * calm * (1 - k); r = (l + (r - l) * 1.16) * d; g = (l + (g - l) * 1.16) * d; b = (l + (b - l) * 1.16) * d + 0.012 * calm;
            if (m > 0) { let u = R[i], v = G[i], c = B[i]; const L = 0.3 * u + 0.59 * v + 0.11 * c, K = clamp(L + 0.42 * punch * (L - 0.46) * (1 - fire[i])) / max(0.02, L), S = 1 + 0.16 * punch; u = L * K + (u - L) * S * K; v = L * K + (v - L) * S * K; c = L * K + (c - L) * S * K; r += (u - r) * m; g += (v - g) * m; b += (c - b) * m; }
            r = 1 - (1 - clamp(r)) * (1 - gl * clamp(hr[i])); g = 1 - (1 - clamp(g)) * (1 - gl * 0.8 * clamp(hg[i])); b = 1 - (1 - clamp(b)) * (1 - gl * 0.7 * clamp(hb[i]));
            px[p] = 255 * clamp(r); px[p + 1] = 255 * clamp(g); px[p + 2] = 255 * clamp(b); px[p + 3] = 255;
        }
        return N;
    }
    return { paint };
})();
