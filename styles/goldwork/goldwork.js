// Goldwork. A patch is a loom: u counts strands across it, v runs root to tip.
// Feed the shader thread coordinates, not screen coordinates. A turning piece
// keeps its twist and carries the same few darker strands from frame to frame.
const Goldwork = (() => {
    const vertex = `#version 300 es
    layout(location=0) in vec2 point;
    layout(location=1) in vec2 uv;
    layout(location=2) in vec3 dye;
    layout(location=3) in vec4 info;
    uniform vec2 size;
    uniform vec4 camera;
    layout(location=4) in vec2 normal;
    out vec2 p, st, grain;
    out vec3 ink;
    flat out vec4 m;
    void main() {
        vec2 d = point - camera.xy;
        vec2 pos = mat2(camera.z, camera.w, -camera.w, camera.z) * d;
        gl_Position = vec4(pos * vec2(2., -2.) / size, 0., 1.);
        p = point;
        st = uv;
        grain = normal;
        ink = dye / 255.;
        m = info;
    }`;

    const fragment = `#version 300 es
    precision highp float;
    in vec2 p, st, grain;
    in vec3 ink;
    flat in vec4 m;
    out vec4 frag;
    uniform vec2 lamp;
    const float tau = 6.2831853;
    float hash(vec2 v) {
        vec3 a = fract(v.xyx * vec3(.1031,.1030,.0973));
        a += dot(a, a.yzx + 33.33);
        return fract((a.x + a.y) * a.z);
    }
    float sq(float x) { return x*x; }
    float wave(float x) {
        return cos(tau*x) * (1.-smoothstep(.2,.72,fwidth(x)));
    }
    void main() {
        float a = m.w;
        vec3 col = ink;
        if (m.x < .5) {
            // Alternating twill ridges separated by dark pits at the crossings.
            vec2 q = mat2(.95,.31,-.31,.95)*p;
            float warp = wave(q.x*.38);
            float weft = wave(q.y*.44);
            float bias = wave((q.x-q.y)*.105);
            float slub = hash(floor(q*vec2(.55,.12)))-.5;
            float fall = smoothstep(300.,1150.,length(p));
            float glow = .5+.5*cos(.004*q.x+sin(.007*q.y)+lamp.x);
            col *= (1.1 + .26*glow - .51*fall) *
                (1.+.12*warp+.10*weft+.075*bias+.14*slub+.045*sin(q.x*.04+q.y*.033));
        } else if (m.x < 2.5) {
            bool metal = m.x > 1.5;
            float u = st.x * m.y;
            float v = st.y * m.z;
            float side = st.x*2.-1.;
            float aa = max(.0001,fwidth(st.x));
            float edge = min(st.x,1.-st.x);
            a *= smoothstep(-.60*aa,.40*aa,edge);
            // Light falls across each interpolated strand.
            vec2 n = normalize(grain+1e-10);
            float incidence = dot(n,lamp);
            float ridge = sqrt(max(0.,1.-side*side));
            float gleam = incidence - side*.45 + .22*sin(st.y*5.7);
            float soft = 1./(1.+6.*sq(gleam));
            float hot = 1./(1.+80.*sq(gleam));
            if (metal) {
                // Very fine wire wrapped round a silk core. Crossing ties bite
                // into the wire at a much longer interval than the winding.
                float turn = v*.40 + side*.27;
                float tie = smoothstep(.40,.49,abs(fract(.052*v)-.5)) *
                            (1.-smoothstep(.03,.25,fwidth(v)*.052));
                float wire = .94+.22*wave(turn)-.21*tie;
                float facet = 1./(1.+35.*sq(side+.35*incidence+.14));
                col = ink * (.44+.51*ridge+.27*soft+.32*facet) * wire;
                col += vec3(1.,.86,.52) * (.32*hot+.27*facet+.08*soft)*ridge;
            } else {
                // Long-and-short silk. A slight meander and two finer plies
                // break up the perfectly regular pitch of the satin stitches.
                u += .11*sin(.099*v+u*.36)+.047*sin(.48*v+u*.8);
                float yarn = hash(vec2(floor(u),m.y));
                float pitch = 1.-smoothstep(.38,1.1,fwidth(u));
                float fibres = .92 + .218*wave(u) + .128*wave(2.*u-.24*v)
                            + .24*pitch*(yarn-.5);
                float split = fract(v/25.+yarn);
                fibres -= .22*pitch*smoothstep(.92,1.,split);
                col *= fibres * (.52+.47*ridge+.16*soft+.13*hot+.09*side*incidence);
                col += vec3(1.,.91,.73)*(.031*soft+.061*hot)*ridge;
            }
        } else {
            vec2 d = st*2.-1.;
            float r = length(d);
            if (m.x < 3.5) {
                // Seed pearl or polished jet.
                float z = sqrt(max(0.,1.-dot(d,d)));
                float k = length(d-vec2(-.34,-.38));
                float spot = 1./(1.+65.*k*k);
                col = ink*(.52+.55*z-.26*dot(d,vec2(.6,.8))) +
                    vec3(1.,.94,.83)*(.95*spot+.24*smoothstep(.77,1.,r));
                a *= 1.-smoothstep(.99-fwidth(r),1.01,r);
            } else {
                a *= 1.-smoothstep(.32,1.,r);
            }
        }
        frag = vec4(col,a);
    }`;

    const pi = Math.PI;
    const gold = [226, 159, 58], straw = [255, 207, 123], bronze = [138, 72, 27];
    const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
    const polar = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)];
    const arc = (x, y, r, a = 0, span = 2 * pi) => v => polar(x, y, r, a + span * v);
    const cubic = (a, b, c, d) => t => [0, 1].map(i =>
        (1-t)**3 * a[i] + 3*t*(1-t)**2 * b[i] + 3*t*t*(1-t) * c[i] + t**3 * d[i]);

    function loom({ W, H, px }) {
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = px;
        const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false });
        if (!gl) throw new Error('Goldwork needs WebGL 2');
        const program = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
            const s = gl.createShader(type);
            gl.shaderSource(s, source);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
            gl.attachShader(program, s);
            gl.deleteShader(s);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        const uniform = key => gl.getUniformLocation(program, key);
        gl.uniform2f(uniform('size'), W, H);
        const camera = uniform('camera'), lamp = uniform('lamp');
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        const stride = 13;
        let offset = 0;
        [2, 2, 3, 4, 2].forEach((size, i) => {
            gl.enableVertexAttribArray(i);
            gl.vertexAttribPointer(i, size, gl.FLOAT, false, 4 * stride, offset);
            offset += size * 4;
        });
        // Painter order in a single indexed batch. No GPU or CPU history in the image.
        let points = new Float32Array(65536 * stride), faces = new Uint32Array(300000);
        let count = 0, index = 0;
        function reserve(n, k) {
            if (count + n * stride > points.length) {
                const b = new Float32Array(2 * points.length + n * stride);
                b.set(points);
                points = b;
            }
            if (index + k > faces.length) {
                const b = new Uint32Array(2 * faces.length + k);
                b.set(faces);
                faces = b;
            }
        }
        function patch(map, colour, { across = 6, along = 12, threads = 18, length = 50, type = 1, alpha = 1 } = {}) {
            if (alpha <= 0) return;
            reserve((across+1)*(along+1), 6*across*along);
            const first = count;
            const solid = typeof colour !== 'function';
            for (let j = 0; j <= along; j++) {
                const v = j / along;
                for (let i = 0; i <= across; i++) {
                    const u = i / across;
                    const p = map(u, v), c = solid ? colour : colour(u, v);
                    if (i && j) {
                        const d = count / stride, b = d - across - 1;
                        faces[index++] = b-1; faces[index++] = b; faces[index++] = d;
                        faces[index++] = b-1; faces[index++] = d; faces[index++] = d-1;
                    }
                    points[count++] = p[0]; points[count++] = p[1];
                    points[count++] = u; points[count++] = v;
                    points[count++] = c[0]; points[count++] = c[1]; points[count++] = c[2];
                    points[count++] = type; points[count++] = threads;
                    points[count++] = length; points[count++] = alpha;
                    points[count++] = 0; points[count++] = 0;
                }
            }
            // Average the incoming and outgoing thread tangents at each knot.
            // A per-triangle derivative leaves facets across the macro shots.
            if (type !== 1 && type !== 2) return;
            const row = (across+1)*stride;
            for (let k=first; k<count; k+=stride) {
                const prev = k-row >= first ? k-row : k;
                const next = k+row < count ? k+row : k;
                const dx = points[next]-points[prev], dy = points[next+1]-points[prev+1];
                const norm = 1/Math.sqrt(dx*dx+dy*dy+1e-9);
                points[k+11] = -dy*norm;
                points[k+12] = dx*norm;
            }
        }
        function cord(path, width = 3, colour = gold, n = 32, alpha = 1) {
            if (alpha <= 0) return;
            const pts = Array.from({ length: n+1 }, (_, i) => path(i/n));
            let length = 0;
            const pairs = pts.map(([x, y], i) => {
                const a = pts[i-1] || pts[i], b = pts[i+1] || pts[i];
                const dx = a[1]-b[1], dy = b[0]-a[0];
                const w = typeof width === 'function' ? width(i/n) : width;
                const f = w*.5 / (Math.hypot(dx, dy) || 1);
                length += Math.hypot(a[0]-x, a[1]-y);
                return [[x-dx*f, y-dy*f], [x+dx*f, y+dy*f]];
            });
            patch((u,v) => pairs[Math.round(v*n)][u], colour, { type: 2, length, across: 1, along: n, alpha });
        }
        function bead(x, y, r, colour = straw, alpha = 1) {
            patch((u,v) => [x+(2*u-1)*r, y+(2*v-1)*r], colour, { type: 3, across: 1, along: 1, alpha });
        }
        function shade(x, y, rx, ry, alpha = .6, colour = [1, 4, 12]) {
            patch((u,v) => [x+(2*u-1)*rx, y+(2*v-1)*ry], colour, { type: 4, across: 1, along: 1, alpha });
        }
        function begin({ x = 0, y = 0, zoom = 1, roll = 0, light = 0, cloth = [7, 24, 37] } = {}) {
            count = index = 0;
            gl.uniform4f(camera, x, y, Math.cos(roll)*zoom, Math.sin(roll)*zoom);
            gl.uniform2f(lamp, Math.cos(light), Math.sin(light));
            const r = Math.hypot(W, H) / zoom;
            patch((u,v) => [x+(u-.5)*r, y+(v-.5)*r], cloth, { type: 0, across: 1, along: 1 });
        }
        function print(g) {
            gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, count), gl.STREAM_DRAW);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces.subarray(0, index), gl.STREAM_DRAW);
            gl.drawElements(gl.TRIANGLES, index, gl.UNSIGNED_INT, 0);
            g.drawImage(canvas, 0, 0, W, H);
        }
        return { begin, patch, cord, bead, shade, print };
    }
    return { loom, mix, arc, polar, cubic, gold, straw, bronze };
})();
