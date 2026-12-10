// cel-anime · the photographic finish: a frame of a 1990s TV anime as it is seen today on captures.
// Global: CelFilm. Call CelFilm.post(ctx, t, env, opts) from a scene's post(ctx, t, env), and
// CelFilm.sparkle(g, x, y, size, t, opts) from its draw.
//
// The drawings are clean vectors (flat cel colours, thin dark lines, a painted background). A frame of
// the time was painted on cels, photographed on film under a rostrum camera and transferred to
// standard-definition video; the copies that circulate today add a tape or a faded print to that.
// What the chain does to the picture, in the order it happens, with the numbers measured on three
// reference stills (none of them is copied here; every length is a fraction of the frame's HEIGHT, so
// the finish looks the same at any size and any aspect; an output is compared with its reference at
// the reference's own size, 564 to 750 lines):
//   - paint: a flat fill is never quite flat. Inside one cel fill luma wanders by 0.2–0.3 % of its
//     value at scales over 0.004 H: faint, and fixed to the frame;
//   - film: the frame weaves a fraction of a pixel and its exposure flickers, new on every film frame
//     (the drawing is held for two or three frames, each one is its own exposure); grain lives in
//     luma. Measured INSIDE cel fills, paint by paint (a painted background has a texture of its own
//     that is not grain): std 0.002–0.004 of full scale on the two video references, 0.013 on the
//     print, half that in the print's darks; each colour difference has 0.002–0.003 of its own; bright
//     areas bleed into what is next to them (halation, and the diffusion these shows were shot
//     through): on the broadcast reference the dark side of a white edge is lifted by 1.5 % of the
//     step at 0.004 H and by 0.5 % at 0.02 H; on the tape by 6 % at 0.008 H and 1 % at 0.03 H across
//     (half as far down), with red at 2–3 times green within 0.008 H of the edge;
//   - video: fewer lines than we draw. A luma edge takes 0.0012–0.0043 H to go from 10 to 90 %; a
//     chroma edge 0.0065–0.012 H, as wide down as across (a 4:2:0 copy, not an analogue line); on the
//     tape, red sits 0.0033 H to the right of green and blue 0.0037 H to its left, which is the red and
//     cyan fringe of every strong edge;
//   - the grade: blacks are not black and whites are not white, and the two are of different colours;
//     that is the cast. Between them the three references agree: the same skin paint sits at the same
//     place between each one's black and white (0.96, 0.84, 0.82), so the mid tones are left alone
//     (saturation 1, cast 1) and a scene is painted in neutral colours: see grade() and paint().
// The references show no dust, hair or scratch (searched in their flat fills: every outlier is a drawn
// detail), so the finish adds none.
//
// How it is built. skate-toon's tv.js does all of this in one WebGL2 fragment pass with 35 texture
// taps. The headless browser renders WebGL in software, where every tap is paid for on every pixel
// (tv.js: 370 ms a frame at 1440×1080) while the 2D canvas scales and blends a whole frame in
// 0.5–7 ms. So the work is split by what it is:
//   - optics (what moves light sideways: weave, softness, fringe, and the blurred copies that soft
//     colour and glow are made from) is done on the 2D canvas, on reduced copies of the frame;
//   - emulsion and signal (what happens to a pixel on its own: paint mottle, the glow's lift,
//     exposure, the grade, the colour taken from the softer copy, grain) is one fragment pass: three
//     texel fetches and two filtered taps of small textures.
// Cost at 1440×1080 in the headless browser: 65–75 ms a frame for 'broadcast', 55–70 for 'print',
// 75–90 for 'tape' (about 40 ms of it is the pass with its upload and read-back).
const CelFilm = (() => {
    const LUMA = [0.299, 0.587, 0.114];
    // The darkest paint of a scene (hair black). The grade puts it on the look's black point, and pure
    // white on its white point; anything darker than this is the black point too.
    const INK = '#1d1a22';

    // The looks. Lengths are fractions of the frame height; levels are 0..1 of full scale.
    //   black, white  what INK and pure white become (the darkest and lightest 1 % of the reference)
    //   sat, cast     chroma gain, and a per-channel gamma of the mid tones (1 = straight line)
    //   soft          sigma of a luma edge, across and down (its 10–90 % width / 2.56)
    //   chroma        sigma of a chroma edge, across and down
    //   grain         std of luma grain in mid-tone fills, as the frame holds it at 1080 lines (a
    //                 capture of 750 lines reads three quarters of it); grainTone: how many times that
    //                 in the darks and in the lights; grainSize: sigma of one grain, across and down;
    //                 grainCoarse: the share of a second grain 2.5 times as large
    //   chromaGrain   std of the grain of each colour difference (Cb, Cr), chromaGrainTone: how many
    //                 times that in the darks and in the lights, chromaGrainSize: its sigma
    //   paint         the mottle of a painted fill: std of its luma, as a share of its level
    //   glow          the wide veil of the bleed: the share of the difference a dark area takes from a
    //                 white next to it (glowSize: its sigma across and down; glowTint: that share
    //                 channel by channel); halo, haloSize, haloTint: the same for the tight rim
    //   fringe        how far red sits to the right and blue to the left of green
    //   weave, flicker  how far the frame wanders from one film frame to the next, and how much its
    //                 exposure does (neither can be measured on a still: a fraction of a pixel, half a
    //                 percent)
    const LOOKS = {
        // reference 3: a clean capture of a broadcast master. Sharp, bathed in pink (white is
        // #fee4dc and red clips: skin, pinks and whites all sit at R = 1), black a dark plum #210d12.
        // Its bleed is a neutral veil and has no rim: the red it shows on the dark side of an edge
        // (R up by 3 % of the step at 0.004 H, G down by 1 %, luma unmoved) is the soft colour of the
        // skin or the pink next to it, which the chroma step makes.
        broadcast: {
            black: [0.128, 0.052, 0.069], white: [1.045, 0.893, 0.862], sat: 1, cast: [1, 1, 1],
            soft: [0.00074, 0.00060], chroma: [0.0025, 0.0025],
            grain: 0.0043, grainTone: [1.15, 0.90], grainSize: [0.0013, 0.00148], grainCoarse: 0.7,
            chromaGrain: [0.0039, 0.0030], chromaGrainTone: [1.4, 0.85], chromaGrainSize: 0.0040,
            paint: 0.0010,
            glow: 0.042, glowSize: [0.020, 0.020], glowTint: [1, 1, 1], halo: 0, haloSize: [0.004, 0.0052], haloTint: [1, 0, 0],
            fringe: [0, 0], weave: 0.00017, flicker: 0.005,
        },
        // reference 2: a tape, as the «vaporwave» copies show it. Soft, crushed blacks #070507, white a
        // pink-grey #e8cccf, red and blue pulled apart, whites blooming further across than down, with
        // a red rim. fringe is set a sixth wider than the shifts measured (0.00328, 0.00375): read
        // back from the output at the reference's size, with the glow on, the shifts are then those.
        tape: {
            black: [0.027, 0.020, 0.029], white: [0.910, 0.800, 0.813], sat: 1, cast: [1, 1, 1],
            soft: [0.0013, 0.00148], chroma: [0.0033, 0.0017],
            grain: 0.0027, grainTone: [0.70, 0.92], grainSize: [0.0029, 0.0023], grainCoarse: 0,
            chromaGrain: [0.0025, 0.0021], chromaGrainTone: [0.75, 1], chromaGrainSize: 0.0036,
            paint: 0.0010,
            glow: 0.21, glowSize: [0.020, 0.012], glowTint: [1, 1, 1], halo: 0.25, haloSize: [0.004, 0.0052], haloTint: [1, 0, 0],
            fringe: [0.00385, 0.00415], weave: 0.0004, flicker: 0.006,
        },
        // reference 1: an aged print. Low contrast (black a green-grey #272a21, white a cream #daba9f),
        // heavy fine grain, no bleed to speak of, registration intact.
        print: {
            black: [0.155, 0.164, 0.129], white: [0.855, 0.728, 0.624], sat: 0.93, cast: [1, 1, 1],
            soft: [0.00090, 0.00110], chroma: [0.0046, 0.0050],
            grain: 0.0156, grainTone: [0.30, 0.90], grainSize: [0.00083, 0.00083], grainCoarse: 0.08,
            chromaGrain: [0.0020, 0.0019], chromaGrainTone: [1, 1], chromaGrainSize: 0.0022,
            paint: 0.0020,
            glow: 0, glowSize: [0.020, 0.011], glowTint: [1, 1, 1], halo: 0, haloSize: [0.0055, 0.0055], haloTint: [1, 0, 0],
            fringe: [0, 0], weave: 0.0004, flicker: 0.006,
        },
        // a clean scan of the cels, as an illustration of such a frame shows them today: measured on
        // twelve stills drawn in that manner (flat blocks of 16 px: black a neutral #0b0b0b–#161616,
        // the lightest flat paint a cream #eed4bb–#fbd4ac, std 0.003–0.006 inside one fill, lines
        // crisp at 1086 lines). Full contrast, a paper's warmth in the whites, grain a quarter of the
        // print's, sharp, no bleed. The look for a film that should read as drawn, not as aged.
        cel: {
            black: [0.062, 0.060, 0.062], white: [0.955, 0.865, 0.770], sat: 1, cast: [1, 1, 1],
            soft: [0.00055, 0.00055], chroma: [0.0014, 0.0014],
            grain: 0.0040, grainTone: [0.55, 0.90], grainSize: [0.00083, 0.00083], grainCoarse: 0.08,
            chromaGrain: [0.0008, 0.0008], chromaGrainTone: [1, 1], chromaGrainSize: 0.0022,
            paint: 0.0015,
            glow: 0, glowSize: [0.020, 0.011], glowTint: [1, 1, 1], halo: 0, haloSize: [0.0055, 0.0055], haloTint: [1, 0, 0],
            fringe: [0, 0], weave: 0.00015, flicker: 0.003,
        },
    };

    const rgb = (c) => (typeof c === 'string' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) : c);
    const hex = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
    const css = (c) => `rgb(${c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(',')})`;
    const lookOf = (l) => (typeof l === 'string' ? LOOKS[l] : l) ?? LOOKS.broadcast;
    // an integer hash, 0..1: the same frame (or the same sparkle on the same drawing) is always the same
    function h01(seed, n) {
        let a = (Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(n | 0, 0x85ebca6b)) >>> 0;
        a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d);
        a = Math.imul(a ^ (a >>> 12), 0x297a2d39);
        return ((a ^ (a >>> 15)) >>> 0) / 4294967296;
    }

    // ---------------------------------------------------------------- emulsion and signal: the shader
    const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;
    // One fragment pass: three texel fetches, and one filtered tap each for a look with soft colour and
    // for a look that glows. CAST, CHROMA and GLOW are compiled in only for a look that needs them:
    // the software GL of the headless browser runs every line for every pixel.
    const FRAG = (defs) => `#version 300 es
precision highp float; precision highp int;
${defs}
uniform sampler2D uTex;    // the frame after the optics
uniform sampler2D uChr;    // a softer, reduced copy of it: where the colour comes from
uniform sampler2D uGlo;    // the glow: blurred, reduced copies of the frame, already weighted channel by channel
uniform vec4 uGloA;        // rgb: the share of the glow each channel takes; a: the scale uGlo is stored at
uniform sampler2D uMot;    // the paint mottle, at half size, fixed to the frame
uniform sampler2D uTile;   // a 512 px tile of grain: luma in r, the two colour differences in g and b
uniform int uTop;          // frame height - 1 (canvas rows run down, GL rows up)
uniform ivec4 uAt;         // where the grain tile sits on this film frame (xy) and how it is mirrored (zw)
uniform vec2 uPx;          // one frame pixel, in texture coordinates
uniform float uAmt, uPaint, uExpo, uSat;
uniform vec3 uInk, uInv, uBlack, uSpan, uCast;
#ifdef TONE
uniform mat3 uMix;         // a shot's tone: the picture's colours mixed (uMix) and lifted (uOff) before the look's grade
uniform vec3 uOff;
#endif
uniform vec3 uGrain;       // luma grain: std in the mid tones, times that in the darks, in the lights
uniform vec4 uChG;         // chroma grain: std of Cb and of Cr in the mid tones, times that in the darks, in the lights
out vec4 outCol;
const vec3 LUMA = vec3(0.299, 0.587, 0.114);
// the grade: saturation, then INK to the black point and white to the white point, channel by channel
// (the two points are of different colours: that is the cast)
vec3 grade(vec3 c) {
#ifdef TONE
    c = clamp(uMix * c + uOff, 0.0, 1.0);
#endif
    float Y = dot(c, LUMA);
    vec3 n = clamp((Y + (c - Y) * uSat - uInk) * uInv, 0.0, 1.0);
#ifdef CAST
    n = pow(n, uCast);
#endif
    return mix(c, uBlack + uSpan * n, uAmt);
}
void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    p.y = uTop - p.y;
    // paint: a slow mottle and a finer one, fixed to the frame (a fill wanders by 0.1–0.2 % of its own
    // level); film: the exposure of this frame
    float m = uExpo * (1.0 + (texelFetch(uMot, p >> 1, 0).r - 0.5) * uPaint);
    vec2 uv = (vec2(p) + 0.5) * uPx;
    vec3 col = texelFetch(uTex, p, 0).rgb;
#ifdef CHROMA
    vec3 chr = texture(uChr, uv).rgb;
#endif
#ifdef GLOW
    // film: halation and diffusion. Bright areas bleed into what is next to them. Where the blurred
    // picture is brighter than the picture, the picture takes a share a of the difference:
    // c + a·max(g − c, 0), so a white lifts the black next to it and is not dimmed by it. uGlo holds
    // a·g, each channel with its own share and its own mix of blurs (on the tape red has a tight rim
    // on top of the wide veil). Done here and not on the canvas because the lift is a level or two of
    // 8 bits: in floats it has no steps, and the grain dithers it on the way out.
    vec3 gv = texture(uGlo, uv).rgb * uGloA.a;
    col += max(gv - uGloA.rgb * col, 0.0);
#ifdef CHROMA
    chr += max(gv - uGloA.rgb * chr, 0.0);
#endif
#endif
    col = grade(col * m);
#ifdef CHROMA
    // video: colour carried with fewer lines than luma (a 4:2:0 copy). The picture keeps its own luma
    // and takes the two colour differences of the softer copy; what leaves the gamut is clipped channel
    // by channel at the end, as a decoder does (a pink bleeds into the white next to it even though
    // its red has nowhere to go)
    chr = grade(chr * m);
    col = chr + (dot(col, LUMA) - dot(chr, LUMA));
#endif
    // grain, new on every film frame: the tile holds noise of unit strength already blurred to the
    // size of a grain; it lands somewhere else, mirrored or not, on every frame. In luma it follows the
    // tone (on the print it halves in the darks); the two colour differences get a coarser, fainter
    // one, added after the colour was softened (on the references it is finer than a colour edge), and
    // go back to RGB with luma untouched
    vec3 gr = texelFetch(uTile, ((p ^ uAt.zw) + uAt.xy) & 511, 0).rgb * 7.96875 - 4.0;
    float yv = dot(col, LUMA), td = smoothstep(0.08, 0.42, yv), tl = smoothstep(0.50, 0.82, yv);
    col += gr.r * uGrain.x * mix(uGrain.y, 1.0, td) * mix(1.0, uGrain.z, tl);
    vec2 cg = gr.gb * uChG.xy * (mix(uChG.z, 1.0, td) * mix(1.0, uChG.w, tl));
    col += vec3(cg.y * 1.4025, -0.3443 * cg.x - 0.7144 * cg.y, cg.x * 1.7730);
    outCol = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

    let st = null;
    function stateFor(W, H) {
        if (st && st.W === W && st.H === H) return st;
        const cv = document.createElement('canvas');
        cv.width = W;
        cv.height = H;
        const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
        st = { W, H, gl, cv, layers: {}, progs: {}, tiles: {} };
        if (!gl) return st;
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        st.tex = texture(gl, 0);
        st.chr = texture(gl, 3, gl.LINEAR);
        st.glo = texture(gl, 4, gl.LINEAR);
        // the paint mottle of this frame size
        const m = mottle(W, H);
        st.motStd = m.std;
        st.mot = texture(gl, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.w, m.h, 0, gl.RED, gl.UNSIGNED_BYTE, m.data);
        gl.viewport(0, 0, W, H);
        return st;
    }
    function texture(gl, unit, filter = gl.NEAREST) {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        return tex;
    }
    function progFor(s, key) {
        if (s.progs[key]) return s.progs[key];
        const gl = s.gl;
        const sh = (type, src) => {
            const o = gl.createShader(type);
            gl.shaderSource(o, src);
            gl.compileShader(o);
            if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('CelFilm shader: ' + gl.getShaderInfoLog(o));
            return o;
        };
        const pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
        gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG(key.split(' ').filter(Boolean).map((d) => '#define ' + d).join('\n'))));
        gl.bindAttribLocation(pr, 0, 'aPos');
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('CelFilm link: ' + gl.getProgramInfoLog(pr));
        const u = {};
        for (const n of ['uTex', 'uChr', 'uGlo', 'uGloA', 'uPx', 'uChG', 'uMot', 'uTile', 'uTop', 'uAt', 'uAmt', 'uPaint', 'uExpo', 'uSat', 'uInk', 'uInv', 'uBlack', 'uSpan', 'uCast', 'uGrain', 'uMix', 'uOff']) u[n] = gl.getUniformLocation(pr, n);
        return (s.progs[key] = { pr, u });
    }

    // The paint mottle: smooth value noise on two lattices (cells of 48 and of 13 units of H / 1080),
    // at half the frame's size, 0.5 = no change. Made once per frame size.
    function mottle(W, H) {
        const w = (W + 1) >> 1, h = (H + 1) >> 1, data = new Uint8Array(w * h), f = new Float32Array(w * h);
        for (const [cell, gain, seed] of [[48, 0.6, 101], [13, 0.4, 202]]) {
            const c = (cell * H) / 1080 / 2, cols = Math.ceil(w / c) + 2, rows = Math.ceil(h / c) + 2, lat = new Float32Array(cols * rows);
            for (let i = 0; i < lat.length; i++) lat[i] = h01(seed, i) - 0.5;
            for (let y = 0; y < h; y++) {
                const qy = y / c, iy = Math.floor(qy), ty = qy - iy, sy = ty * ty * (3 - 2 * ty), r0 = iy * cols, r1 = r0 + cols;
                for (let x = 0; x < w; x++) {
                    const qx = x / c, ix = Math.floor(qx), tx = qx - ix, sx = tx * tx * (3 - 2 * tx);
                    const a = lat[r0 + ix] + (lat[r0 + ix + 1] - lat[r0 + ix]) * sx, b = lat[r1 + ix] + (lat[r1 + ix + 1] - lat[r1 + ix]) * sx;
                    f[y * w + x] += gain * (a + (b - a) * sy);
                }
            }
        }
        let s2 = 0;
        for (let i = 0; i < f.length; i++) {
            s2 += f[i] * f[i];
            data[i] = Math.round(127.5 + f[i] * 255);
        }
        return { w, h, data, std: Math.sqrt(s2 / f.length) };
    }

    // The grain tile of a look at this frame size: white noise from the integer hash, blurred to the
    // size of a grain (a tile that wraps), brought to unit strength; luma grain in r, the two colour
    // differences in g and b. Luma grain is a fine noise plus a share of one 2.5 times as coarse: on
    // the references its autocorrelation falls slower than one gaussian's (0.7, 0.45, 0.25 at 1, 2 and
    // 3 pixels of a 750-line frame). Made once per look and size.
    function noise(N, sx, sy, seed) {
        let a = new Float32Array(N * N), b = new Float32Array(N * N);
        for (let i = 0; i < a.length; i++) a[i] = h01(seed, i) + h01(seed + 50, i) - 1;
        for (const [sig, step] of [[sx, 1], [sy, N]]) {
            if (sig < 0.25) continue;
            const R = Math.ceil(sig * 2.6), k = [];
            for (let i = -R; i <= R; i++) k.push(Math.exp((-i * i) / (2 * sig * sig)));
            for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
                let v = 0;
                if (step === 1) for (let i = -R; i <= R; i++) v += k[i + R] * a[y * N + ((x + i) & (N - 1))];
                else for (let i = -R; i <= R; i++) v += k[i + R] * a[((y + i) & (N - 1)) * N + x];
                b[y * N + x] = v;
            }
            [a, b] = [b, a];
        }
        let m = 0, s2 = 0;
        for (let i = 0; i < a.length; i++) m += a[i];
        m /= a.length;
        for (let i = 0; i < a.length; i++) s2 += (a[i] - m) ** 2;
        const k = 1 / Math.sqrt(s2 / a.length);
        for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) * k;
        return a;
    }
    function grainNoise(N, sx, sy, coarse, seed) {
        const a = noise(N, sx, sy, seed);
        if (!(coarse > 0)) return a;
        const b = noise(N, sx * 2.5, sy * 2.5, seed + 5), k = 1 / Math.hypot(1 - coarse, coarse);
        for (let i = 0; i < a.length; i++) a[i] = ((1 - coarse) * a[i] + coarse * b[i]) * k;
        return a;
    }
    function tileFor(s, L) {
        const gl = s.gl, H = s.H;
        const sig = [L.grainSize[0] * H, L.grainSize[1] * H, L.chromaGrainSize * H], co = L.grainCoarse ?? 0, key = [...sig, co].map((v) => v.toFixed(2)).join();
        if (!s.tiles[key]) {
            const N = 512, data = new Uint8Array(N * N * 4).fill(255);
            [[sig[0], sig[1], co, 11], [sig[2], sig[2], 0, 22], [sig[2], sig[2], 0, 33]].forEach(([sx, sy, c, seed], ch) => {
                const f = grainNoise(N, sx, sy, c, seed);
                for (let i = 0; i < f.length; i++) data[i * 4 + ch] = Math.min(255, Math.max(0, Math.round(128 + f[i] * 32)));
            });
            s.tiles[key] = texture(gl, 2);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
        }
        return s.tiles[key];
    }

    // ---------------------------------------------------------------- optics: the 2D canvas
    // What the canvas already did to an edge before the finish sees it (antialiasing), as a variance
    // in px²; it is taken off the look's sigmas so that the result, not the kernel, has them.
    const AA2 = 0.12;
    // Halving a picture f times over and scaling it back up blurs it by a variance of f²/4 − 1/12 px²
    // (a box f wide down, a tent 2f wide up).
    const du = (f) => (f > 1 ? (f * f) / 4 - 1 / 12 : 0);
    // the largest reduction (a power of two) whose own blur stays under a share of the variance wanted
    const factor = (v, share, max = 64) => {
        let f = 1;
        while (f < max && du(f * 2) <= share * v) f *= 2;
        return f;
    };
    const pair = (v) => (Array.isArray(v) ? v : [v, v]);
    function layer(s, name, w, h) {
        let c = s.layers[name];
        if (!c || c.width !== w || c.height !== h) {
            c = s.layers[name] = document.createElement('canvas');
            c.width = w;
            c.height = h;
            c.g = c.getContext('2d', { alpha: false });
        }
        return c;
    }
    // The taps of a small blur: whole-pixel offsets and their weights, with a variance of v px² and a
    // centre of gravity mu px off (that is how the frame weaves by a fraction of a pixel without being
    // resampled). Three taps while they can carry it, a sampled gaussian beyond.
    function taps(v, mu = 0) {
        v = Math.max(v, Math.abs(mu) - mu * mu);     // a shift of mu needs at least this much blur
        if (v < 1e-4) return [[0, 1]];
        if (v + mu * mu <= 0.56) return [[0, 1 - v - mu * mu], [1, (v + mu * mu + mu) / 2], [-1, (v + mu * mu - mu) / 2]];
        const R = v <= 1.1 ? 2 : Math.ceil(2.3 * Math.sqrt(v));
        let s2 = v, out = [];
        for (let it = 0; it < 4; it++) {
            let sum = 0, m1 = 0, m2 = 0;
            out = [];
            for (let i = -R; i <= R; i++) out.push([i, Math.exp(-((i - mu) ** 2) / (2 * s2))]);
            for (const o of out) sum += o[1];
            for (const o of out) { o[1] /= sum; m1 += o[0] * o[1]; m2 += o[0] * o[0] * o[1]; }
            s2 *= v / (m2 - m1 * m1);                // what the cut tails took away
        }
        return out.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
    }
    // dst = src blurred along one axis by a list of taps: the centre tap first, the others blended over
    // it one by one, each with the share of the running total that is its own. `solid` says src has no
    // transparent pixel (it is one of our own layers): it can then be drawn over whatever dst holds,
    // which the canvas does four times faster than replacing it ('copy'), to the same pixels.
    function pass(dst, src, tp, down, solid) {
        const g = dst.g;
        let acc = 0;
        g.globalAlpha = 1;
        g.globalCompositeOperation = solid ? 'source-over' : 'copy';
        g.drawImage(src, 0, 0);
        g.globalCompositeOperation = 'source-over';
        for (const [k, w] of tp) {
            acc += w;
            if (k === 0 || w < 0.003) continue;
            g.globalAlpha = w / acc;
            if (down) g.drawImage(src, 0, k);
            else g.drawImage(src, k, 0);
        }
        g.globalAlpha = 1;
    }
    // src blurred by a variance of (vx, vy) px², shifted by (mx, my) px, in a canvas of its own
    function blur(s, name, src, vx, vy, mx, my, solid) {
        const a = layer(s, name + 'a', src.width, src.height), b = layer(s, name + 'b', src.width, src.height);
        pass(a, src, taps(vx, mx), false, solid);
        pass(b, a, taps(vy, my), true, true);
        return b;
    }
    const fill = (c, op, color, alpha = 1) => {
        c.g.globalCompositeOperation = op;
        c.g.globalAlpha = alpha;
        c.g.fillStyle = color;
        c.g.fillRect(0, 0, c.width, c.height);
        c.g.globalAlpha = 1;
    };
    const draw = (c, op, img, alpha = 1) => {
        c.g.globalCompositeOperation = op;
        c.g.globalAlpha = alpha;
        c.g.drawImage(img, 0, 0, c.width, c.height);
        c.g.globalAlpha = 1;
    };
    // Reduced and blurred copies of one picture (`solid`: it has no transparent pixel).
    function reducer(s, tag, src, solid) {
        // each level half the one before (a 2×2 box), made when first asked for
        const pyr = [src];
        const level = (i) => {
            while (pyr.length <= i) {
                const p = pyr[pyr.length - 1], c = layer(s, tag + pyr.length, Math.max(1, (p.width + 1) >> 1), Math.max(1, (p.height + 1) >> 1));
                draw(c, p !== src || solid ? 'source-over' : 'copy', p);
                pyr.push(c);
            }
            return pyr[i];
        };
        // the picture reduced fx times across and fy times down
        const grid = (fx, fy) => {
            let c = level(Math.log2(Math.min(fx, fy))), f = Math.min(fx, fy);
            for (; f < Math.max(fx, fy); f *= 2) {
                const n = layer(s, `${tag}${fx}x${fy}_${f}`, fx > fy ? Math.max(1, (c.width + 1) >> 1) : c.width, fx > fy ? c.height : Math.max(1, (c.height + 1) >> 1));
                draw(n, c !== src || solid ? 'source-over' : 'copy', c);
                c = n;
            }
            return c;
        };
        // a blurred copy with sigmas (sx, sy) px: reduced as far as `share` allows (the reduction's own
        // blur is that share of the variance at most; the rest is done there with a few taps, so the
        // result does not depend on where an edge falls on the reduced grid). Returns a small canvas.
        const soft = (name, sx, sy, share) => {
            const vx = sx * sx, vy = sy * sy, fx = factor(vx, share, src.width / 8), fy = factor(vy, share, src.height / 8), c = grid(fx, fy);
            return blur(s, tag + name, c, (vx - du(fx)) / (fx * fx), (vy - du(fy)) / (fy * fy), 0, 0, c !== src || solid);
        };
        return { grid, soft };
    }

    // Red a little to the right (dr px) and blue a little to the left (db px, negative) of green, in
    // place: the picture is split into its three primaries and put back together.
    function fringe(s, c, dr, db, tag) {
        const r = layer(s, tag + 'r', c.width, c.height), b = layer(s, tag + 'b', c.width, c.height);
        draw(r, 'source-over', c);
        fill(r, 'multiply', '#ff0000');
        draw(b, 'source-over', c);
        fill(b, 'multiply', '#0000ff');
        fill(c, 'multiply', '#00ff00');
        c.g.globalCompositeOperation = 'lighter';
        for (const [q, d] of [[r, dr], [b, db]]) {
            c.g.drawImage(q, d, 0);
            // the strip the shifted copy leaves bare takes the copy's own edge
            if (d > 0) c.g.drawImage(q, 0, 0, 1, q.height, 0, 0, d, q.height);
            else c.g.drawImage(q, q.width - 1, 0, 1, q.height, q.width + d, 0, -d, q.height);
        }
    }

    // Returns the frame after the optics (pic), for a look with soft colour the softer reduced copy of
    // it the colour is taken from (chr), and for a look that glows the glow (glo) with each channel's
    // share and the scale it is stored at (gloA).
    function optics(s, src, L, fr, k) {
        const { W, H } = s, R = reducer(s, 'p', src, false);

        // film: gate weave. The whole frame a fraction of a pixel off, new on every exposure.
        const wv = (L.weave ?? 0) * H * k.amount;
        const wx = (h01(fr, 3) * 2 - 1) * wv, wy = (h01(fr, 9) * 2 - 1) * wv;
        // film and video: soft focus and the few lines of the video, as one blur of luma. Sharp looks
        // are blurred at full size with three to five taps an axis, which also carry the weave; a soft
        // one (the tape: sigma 1.8 px of 1080) is reduced first, and everything below happens on the
        // reduced picture, scaled back up once at the end.
        const vx = Math.max((L.soft[0] * k.soft * H) ** 2 - AA2, 0), vy = Math.max((L.soft[1] * k.soft * H) ** 2 - AA2, 0);
        const fx = factor(vx, 0.5, 4), fy = factor(vy, 0.5, 4), g0 = R.grid(fx, fy);
        const work = blur(s, 'w', g0, (vx - du(fx)) / (fx * fx), (vy - du(fy)) / (fy * fy), fx === 1 ? wx : 0, fy === 1 ? wy : 0, g0 !== src);

        // video: red and blue out of register: red goes back a little to the right and blue a little to
        // the left of green
        const sr = L.fringe[0] * k.fringe * H, sb = -L.fringe[1] * k.fringe * H, split = Math.abs(sr) + Math.abs(sb) > 0.02;
        if (split) fringe(s, work, sr / fx, sb / fx, 'f');

        // film: halation and diffusion, prepared here and added by the shader. A wide veil (wider across
        // than down on the tape) and, tight against the edge, a rim that only some channels have (red,
        // on the tape): two blurred, reduced copies of the frame, each weighted channel by channel with
        // its share, summed into one small picture. It goes out of register like the frame does.
        const Aw = (L.glow ?? 0) * k.glow, Ah = (L.halo ?? 0) * k.glow, tw = L.glowTint ?? [1, 1, 1], th = L.haloTint ?? [1, 0, 0];
        const gloA = [0, 1, 2].map((i) => Aw * tw[i] + Ah * th[i]), gloS = Math.max(...gloA);
        let glo = null;
        if (gloS > 0.002) {
            const hs = pair(L.haloSize ?? 0.0055);
            const wide = Aw > 0.001 ? R.soft('g', L.glowSize[0] * H, L.glowSize[1] * H, 0.5) : null;
            const halo = Ah > 0.001 ? R.soft('h', hs[0] * H, hs[1] * H, 0.3) : null;
            const top = halo ?? wide;
            glo = layer(s, 'glo', top.width, top.height);
            draw(glo, 'source-over', top);
            fill(glo, 'multiply', css((halo ? th.map((v) => v * Ah) : tw.map((v) => v * Aw)).map((v) => v / gloS)));
            if (halo && wide) {
                const t = layer(s, 'glw', wide.width, wide.height);
                draw(t, 'source-over', wide);
                fill(t, 'multiply', css(tw.map((v) => (v * Aw) / gloS)));
                draw(glo, 'lighter', t);
            }
            if (split) fringe(s, glo, (sr * glo.width) / W, (sb * glo.width) / W, 'gf');
        }

        let pic = work;
        if (fx > 1 || fy > 1) {
            // back to full size; a reduced axis takes its weave here, as an offset of the scaling (the
            // picture is drawn a hair larger so that no edge is left bare)
            const px = fx > 1 ? Math.ceil(wv) + 1 : 0, py = fy > 1 ? Math.ceil(wv) + 1 : 0;
            pic = layer(s, 'out', W, H);
            pic.g.globalCompositeOperation = 'source-over';
            pic.g.drawImage(work, (fx > 1 ? wx : 0) - px, (fy > 1 ? wy : 0) - py, W + 2 * px, H + 2 * py);
        }

        // video: colour carried with fewer lines than luma. A softer copy of the finished picture, kept
        // small: the shader takes the two colour differences from it (after the grade: a cast turns a
        // grey edge into a colour edge, and that one is soft too). Its blur is what a colour edge has
        // on top of a luma edge.
        const sc = pair(L.chroma ?? 0).map((v) => v * k.soft * H);
        const vcx = sc[0] ** 2 - Math.max((L.soft[0] * k.soft * H) ** 2, AA2), vcy = sc[1] ** 2 - Math.max((L.soft[1] * k.soft * H) ** 2, AA2);
        const chr = Math.max(vcx, vcy) > 0.3 ? reducer(s, 'q', pic, true).soft('c', Math.sqrt(Math.max(vcx, 0.01)), Math.sqrt(Math.max(vcy, 0.01)), 0.5) : null;
        return { pic, chr, glo, gloA: [...gloA, gloS] };
    }

    /**
     * The finish, for a scene's post(ctx, t, env). o (each 0 = off, 1 = as measured on the look's
     * reference, more = heavier):
     *   look    'broadcast' (default), 'tape', 'print', 'cel', or an object like those in CelFilm.LOOKS
     *           (a look of your own: { ...CelFilm.LOOKS.broadcast, fringe: [0.001, 0.001] })
     *   amount  the grade (black and white points, saturation, cast), the weave and the flicker
     *   soft    how few lines the video has: the softness of luma and chroma edges
     *   grain   film grain
     *   paint   the mottle of painted fills
     *   glow    halation: whites bleeding into what is next to them, and the red rim of that bleed
     *   fringe  red and blue pulled apart sideways (nothing on a look that has none)
     *   tone    a shot's own grade, before the look's: three rows [from r, from g, from b, offset] for
     *           the red, the green and the blue of the picture as painted (0…1). The colourist's
     *           pass that takes one shot to the palette of its reference; measured, never typed by
     *           eye. What must land on a colour of its own under it is painted with
     *           paint(target, look, { tone })
     */
    function post(ctx, t, env, o = {}) {
        const [W, H] = env.px, s = stateFor(W, H);
        if (!s.gl) return;
        const L = lookOf(o.look), gl = s.gl;
        const amount = o.amount ?? 1, grain = o.grain ?? 1;
        const fr = Math.floor(t * 24 + 1e-4);      // film frames: 24 a second whatever the scene's rate
        const { pic, chr, glo, gloA } = optics(s, ctx.canvas, L, fr, { amount, soft: o.soft ?? 1, glow: o.glow ?? 1, fringe: o.fringe ?? 1 });

        const { pr, u } = progFor(s, (o.tone ? 'TONE ' : '') + (L.cast.some((v) => v !== 1) ? 'CAST ' : '') + (chr ? 'CHROMA ' : '') + (glo ? 'GLOW' : ''));
        gl.useProgram(pr);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        if (chr) {
            gl.activeTexture(gl.TEXTURE3);
            gl.bindTexture(gl.TEXTURE_2D, s.chr);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, chr);
        }
        if (glo) {
            gl.activeTexture(gl.TEXTURE4);
            gl.bindTexture(gl.TEXTURE_2D, s.glo);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glo);
        }
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, tileFor(s, L));
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, s.mot);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, s.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
        const ink = rgb(L.ink ?? INK), cg = pair(L.chromaGrain ?? 0), cgt = L.chromaGrainTone ?? [1, 1];
        gl.uniform1i(u.uTex, 0);
        gl.uniform1i(u.uMot, 1);
        gl.uniform1i(u.uTile, 2);
        gl.uniform1i(u.uChr, 3);
        gl.uniform1i(u.uGlo, 4);
        gl.uniform4fv(u.uGloA, gloA);
        gl.uniform2f(u.uPx, 1 / W, 1 / H);
        gl.uniform1i(u.uTop, H - 1);
        gl.uniform4i(u.uAt, Math.floor(h01(fr, 21) * 512), Math.floor(h01(fr, 22) * 512), h01(fr, 23) < 0.5 ? 0 : 511, h01(fr, 24) < 0.5 ? 0 : 511);
        gl.uniform1f(u.uAmt, amount);
        gl.uniform1f(u.uPaint, ((L.paint ?? 0) * (o.paint ?? 1)) / s.motStd);
        gl.uniform1f(u.uExpo, 1 + (h01(fr, 5) * 2 - 1) * (L.flicker ?? 0) * amount);
        gl.uniform1f(u.uSat, L.sat);
        gl.uniform3fv(u.uInk, ink);
        gl.uniform3fv(u.uInv, ink.map((v) => 1 / (1 - v)));
        gl.uniform3fv(u.uBlack, L.black);
        gl.uniform3fv(u.uSpan, L.white.map((v, i) => v - L.black[i]));
        gl.uniform3fv(u.uCast, L.cast.map((v) => 1 / v));
        if (o.tone) {
            const M = o.tone;                  // rows r, g, b: [from r, from g, from b, offset]; a mat3 is sent by columns
            gl.uniformMatrix3fv(u.uMix, false, [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]);
            gl.uniform3f(u.uOff, M[0][3], M[1][3], M[2][3]);
        }
        gl.uniform3f(u.uGrain, L.grain * grain, L.grainTone[0], L.grainTone[1]);
        gl.uniform4f(u.uChG, cg[0] * grain, cg[1] * grain, cgt[0], cgt[1]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.cv, 0, 0);
        ctx.restore();
    }

    /**
     * What a scene colour becomes under a look (the grade alone: no glow, no grain). '#rrggbb' in and out.
     * o.tone: the shot's tone first (see post).
     */
    function grade(color, look = 'broadcast', o = {}) {
        const L = lookOf(look), ink = rgb(L.ink ?? INK), c0 = rgb(color);
        const c = o.tone ? o.tone.map((r) => Math.min(1, Math.max(0, r[0] * c0[0] + r[1] * c0[1] + r[2] * c0[2] + r[3]))) : c0;
        const Y = c[0] * LUMA[0] + c[1] * LUMA[1] + c[2] * LUMA[2];
        return hex(c.map((v, i) => L.black[i] + (L.white[i] - L.black[i]) * Math.min(1, Math.max(0, (Y + (v - Y) * L.sat - ink[i]) / (1 - ink[i]))) ** (1 / L.cast[i])));
    }
    /**
     * The colour to paint with so that it lands on `target` after the finish: the grade backwards.
     * Colours sampled from a capture are targets; a scene is painted with paint(target, look).
     */
    function paint(target, look = 'broadcast', o = {}) {
        const L = lookOf(look), ink = rgb(L.ink ?? INK), t0 = rgb(target);
        // A target still printed lighter or warmer than the look has paints beyond the look's
        // white. Clipped channel by channel a skin loses its red alone and turns grey-yellow.
        // o.hue: such a target is brought towards the black point whole, by one factor, and keeps
        //   its hue. For a character's paints; a set's lights are left to clip.
        // o.white: the still's own white (its lightest flat paint). What is nearly neutral beside
        //   it (the whites of the eyes and their shade, a collar, a light) is scaled so the
        //   still's white lands on the look's white: kept whole it would come out a cold grey
        //   beside the look's warm white. Coloured paints take the hue rule.
        const m = o.hue ? Math.min(1, ...t0.map((v, i) => (v > L.white[i] ? (L.white[i] - L.black[i]) / (v - L.black[i]) : 1))) : 1;
        let c = t0.map((v, i) => L.black[i] + (v - L.black[i]) * m);
        if (o.white) {
            const W = rgb(o.white), r = t0.map((v, i) => v / W[i]), mx = Math.max(...r), sat = mx > 0 ? (mx - Math.min(...r)) / mx : 0;
            const u = Math.min(1, Math.max(0, (sat - 0.08) / 0.14)), w = u * u * (3 - 2 * u);
            const ad = t0.map((v, i) => (W[i] > L.white[i] ? L.black[i] + (v - L.black[i]) * (L.white[i] - L.black[i]) / (W[i] - L.black[i]) : v));
            c = c.map((v, i) => ad[i] + (v - ad[i]) * w);
        }
        const n = c.map((v, i) => ink[i] + (1 - ink[i]) * Math.min(1, Math.max(0, (v - L.black[i]) / (L.white[i] - L.black[i]))) ** L.cast[i]);
        const Y = n[0] * LUMA[0] + n[1] * LUMA[1] + n[2] * LUMA[2];
        const p = n.map((v) => Y + (v - Y) / L.sat);
        // o.tone: the shot's tone taken back off as well (its matrix inverted), so the paint lands
        //   on the target under the shot's tone and the look together
        return hex(o.tone ? untone(o.tone, p) : p);
    }
    // a tone backwards: the colour that the tone takes to c
    function untone(M, c) {
        const [a, b, d] = M[0], [e, f, g] = M[1], [h, i, j] = M[2];
        const A = f * j - g * i, B = g * h - e * j, C = e * i - f * h, det = a * A + b * B + d * C;
        const v = [c[0] - M[0][3], c[1] - M[1][3], c[2] - M[2][3]];
        return [
            (A * v[0] + (d * i - b * j) * v[1] + (b * g - d * f) * v[2]) / det,
            (B * v[0] + (a * j - d * h) * v[1] + (d * e - a * g) * v[2]) / det,
            (C * v[0] + (b * h - a * i) * v[1] + (a * f - b * e) * v[2]) / det,
        ];
    }

    /**
     * The cross-filter star these shows put on highlights: four thin rays crossing on the diagonals
     * and a soft core, drawn in the scene (in logical units, before the finish, which then makes it
     * glow). Light is added to what is under it. size is the length of a ray from the centre; on the
     * tape reference a ray is 0.07–0.10 H long and 0.005 H thick, white at the core, pink on the way
     * out and red at the tip (the filter spreads the colours along the ray, red furthest). It
     * twinkles on twos: every 1/12 s the star takes a new length and strength.
     * o: rot (rad, default π/4: diagonal rays), color ('#fff4ea'), alpha (1), twinkle (0–1, default 1),
     *    fringe (0–1: how far the colours spread along the rays, default 1), core (radius of the soft
     *    core as a share of size, default 0.2), thick (ray width as a share of size, default 0.055),
     *    seed (number: stars with different seeds twinkle out of step).
     */
    function sparkle(g, x, y, size, t, o = {}) {
        const d = Math.floor(t * 12 + 1e-6), seed = o.seed ?? Math.round(x * 13 + y * 7);
        const tw = o.twinkle ?? 1, fr = o.fringe ?? 1, c = rgb(o.color ?? '#fff4ea');
        const k = 1 - tw * 0.38 * h01(seed, d), a = (o.alpha ?? 1) * (1 - tw * 0.3 * h01(seed + 7, d));
        const len = size * k, thick = size * (o.thick ?? 0.055), core = size * (o.core ?? 0.2) * (0.8 + 0.2 * k);
        g.save();
        g.translate(x, y);
        g.rotate(o.rot ?? Math.PI / 4);
        g.globalCompositeOperation = 'lighter';
        // the rays, once per primary: red runs the whole length, blue and green stop short of it
        for (const [ch, reach] of [[0, 1], [1, 1 - 0.3 * fr], [2, 1 - 0.2 * fr]]) {
            const l = len * reach, col = [0, 0, 0];
            col[ch] = Math.round(c[ch] * 255);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, l);
            gr.addColorStop(0, `rgba(${col},${a})`);
            gr.addColorStop(0.35, `rgba(${col},${a * 0.6})`);
            gr.addColorStop(1, `rgba(${col},0)`);
            g.fillStyle = gr;
            g.beginPath();
            for (let q = 0; q < 4; q++) {
                const ax = Math.cos((q * Math.PI) / 2), ay = Math.sin((q * Math.PI) / 2);
                g.moveTo(-ay * thick * 0.5, ax * thick * 0.5);
                g.lineTo(ax * l, ay * l);
                g.lineTo(ay * thick * 0.5, -ax * thick * 0.5);
                g.closePath();
            }
            g.fill();
        }
        // the soft core
        const cg = g.createRadialGradient(0, 0, 0, 0, 0, core);
        const cc = c.map((v) => Math.round(v * 255));
        cg.addColorStop(0, `rgba(${cc},${a})`);
        cg.addColorStop(0.3, `rgba(${cc},${a * 0.75})`);
        cg.addColorStop(1, `rgba(${cc},0)`);
        g.fillStyle = cg;
        g.beginPath();
        g.arc(0, 0, core, 0, Math.PI * 2);
        g.fill();
        g.restore();
    }

    return { post, sparkle, grade, paint, LOOKS, INK };
})();
