// Angio builds directed vessel trees in the browser without external dependencies.
// Each map defines its own guides, growth mask and roots.
// Two vessels can cross on screen without sharing a node.
globalThis.Angio = (() => {
  const W = 900, H = 800, N = W * H;
  const { floor, ceil, max, min, hypot, sin, cos, exp, sqrt, PI } = Math;
  const clamp = x => min(1, max(0, x));
  function smooth(a, b, x) {
    const u = clamp((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  }
  function sequence(seed) {
    let s = seed >>> 0;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function surface(width = W, height = H) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c.getContext('2d', { willReadFrequently: true });
  }
  function spline(a, b, c, d, t) {
    return b + .5 * t * (c - a + t * (2*a - 5*b + 4*c - d + t * (3*b - a - 3*c + d)));
  }

  // 1. Sample curved guides and attach forks by node identity.
  function build(map, { seed = 7, spacing = 5.2, rounds = 80 } = {}) {
    if (!(spacing >= 4 && spacing <= 40)) throw Error('spacing must be between 4 and 40');
    const random = sequence(seed), nodes = [], roots = {}, marks = {};
    const [W,H] = map.size || [900,800];
    const mask = surface(W,H), domain = new Path2D(map.domain);
    mask.fill(domain, 'evenodd');
    const pixels = mask.getImageData(0, 0, W, H).data;
    function inside(x, y) {
      return x >= 0 && x < W && y >= 0 && y < H && pixels[4 * (floor(y)*W + floor(x)) + 3] > 127;
    }
    function add(x, y, parent, guide) {
      const length = parent ? hypot(x-parent.x, y-parent.y) : 0;
      const n = { x, y, parent, children: [], guide, length, load: 0, radius: 0, arrival: 0 };
      if (parent) parent.children.push(n);
      nodes.push(n);
      return n;
    }
    for (const [key, p] of Object.entries(map.roots)) roots[key] = add(p[0], p[1], null, true);
    for (const [key, from, pts, profile] of map.trunks) {
      let n = typeof from === 'string' ? roots[from] : marks[from[0]]?.[from[1]];
      if (!n) throw Error('Missing guide origin for ' + key);
      marks[key] = [n];
      const start = nodes.length;
      const p = [[n.x, n.y], ...pts];
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[max(0, i-1)], b = p[i], c = p[i+1], d = p[min(p.length-1, i+2)];
        const count = max(1, ceil(hypot(c[0]-b[0], c[1]-b[1]) / 5));
        for (let j = 1; j <= count; j++) {
          n = add(spline(a[0],b[0],c[0],d[0],j/count), spline(a[1],b[1],c[1],d[1],j/count), n, true);
        }
        marks[key].push(n);
      }
      if (profile) {
        const [width0,width1,signal0,signal1] = profile;
        const total = nodes.slice(start).reduce((s,n)=>s+n.length,0);
        let length = 0;
        for (let k=start;k<nodes.length;k++) {
          const point = nodes[k];
          const f = (length+.5*point.length)/total;
          point.width = width0+(width1-width0)*f;
          point.density = signal0+(signal1-signal0)*f;
          point.track = key;
          length+=point.length;
        }
      }
    }

    // 2. Scatter demand points across the territory. Only the neighbours of
    // each new tip need updating. Trunks may cross outside the growth mask.
    const sources = [], cell = 48, cols = ceil(W/cell), rows = ceil(H/cell);
    const bins = Array.from({ length: cols * rows }, () => []);
    for (let y = 0; y < H; y += spacing) for (let x = 0; x < W; x += spacing) {
      const u = x + random()*spacing, v = y + random()*spacing;
      if (!inside(u, v)) continue;
      const p = { x:u, y:v, near:null, d2:Infinity };
      bins[floor(u/cell) + floor(v/cell)*cols].push(p);
      sources.push(p);
    }
    const step = spacing*1.21, stop = spacing*1.61, reach = 116;
    function register(n, canGrow) {
      if (!inside(n.x,n.y)) return;
      const range = canGrow ? reach : stop;
      for (let b=max(0,floor((n.y-range)/cell)); b<=min(rows-1,floor((n.y+range)/cell)); b++) {
        for (let a=max(0,floor((n.x-range)/cell)); a<=min(cols-1,floor((n.x+range)/cell)); a++) {
          for (const p of bins[a+b*cols]) {
            const d2 = (p.x-n.x)**2 + (p.y-n.y)**2;
            if (d2 >= p.d2 || d2 > range*range) continue;
            p.d2 = d2;
            p.near = d2 < stop*stop ? null : n;
          }
        }
      }
    }
    nodes.forEach(n => register(n, !n.children.length || random() < .095 || !n.parent));
    for (let round = 0; round < rounds; round++) {
      const votes = new Map();
      for (const p of sources) {
        const n = p.near;
        if (!n || n.blocked) continue;
        if (!votes.has(n)) votes.set(n, [0,0,0]);
        const d = sqrt(p.d2), vote = votes.get(n);
        vote[0] += (p.x-n.x) / d;
        vote[1] += (p.y-n.y) / d;
        vote[2]++;
      }
      if (!votes.size) break;
      for (const [n, [vx,vy,total]] of votes) {
        const a = Math.atan2(vy,vx);
        let u = cos(a), v = sin(a);
        if (n.parent) {
          const bias = (n.children.length ? .62 : .43) + .36 * random();
          u += bias*(n.x-n.parent.x)/max(.1,n.length);
          v += bias*(n.y-n.parent.y)/max(.1,n.length);
        }
        const angle = Math.atan2(v,u) + (random()-.5)*.82;
        const length = step*(.89+.22*random());
        const x = n.x + cos(angle)*length, y = n.y + sin(angle)*length;
        const duplicate = n.children.some(c => hypot(c.x-x, c.y-y) < step*.59);
        if (duplicate || !inside(x,y) || !inside((n.x+x)/2,(n.y+y)/2) ||
            (total === 1 && n.children.length > 0) || n.children.length >= 3) {
          n.blocked = true;
          continue;
        }
        register(add(x,y,n,false),true);
      }
    }

    // Taper the finest twigs towards their tips. They add local texture
    // and remain connected to their parent tree.
    const tips=nodes.filter(n=>!n.children.length && !n.guide);
    for (const tip of tips) {
      const base = Math.atan2(tip.y-tip.parent.y,tip.x-tip.parent.x);
      for (let side of [-1,1]) {
        let a=base+side*(.21+random()*.76), p=tip;
        const count=3+floor(random()*9);
        for(let i=0;i<count;i++) {
          a+=(random()-.5)*.49;
          const x=p.x+2.35*cos(a), y=p.y+2.35*sin(a);
          if(!inside(x,y)) break;
          p=add(x,y,p,false);
          p.detail=1-i/count;
        }
      }
    }

    // 3. Estimate calibre from leaves to roots, then arrival times from roots to leaves.
    // These are drawing rules. All values are illustrative and unitless.
    for (let i=nodes.length-1; i>=0; i--) {
      const n = nodes[i];
      n.load = n.detail ? .5 : max(1,n.children.reduce((sum,c) => sum + c.load, 0));
      n.radius = n.width ? n.width/2 : n.detail ? .32*n.detail : .48 * Math.pow(n.load, .408) + (n.guide ? .56 : 0);
    }
    let end = 0;
    for (const n of nodes) {
      if (!n.parent) continue;
      n.arrival = n.parent.arrival + n.length / (.59 + .54*sqrt(n.radius));
      end = max(end, n.arrival);
    }
    for (const n of nodes) n.arrival /= max(1,end);
    return { nodes, sources, domain, roots, width:W, height:H };
  }

  // 4. Project segments independently. Bin their contributions by arrival
  // time to preserve both signals at a crossing.
  function compile(tree) {
    const groups = Array.from({length:192}, () => ({pos:[],weight:[]}));
    function point(n) {
      let x=n.x, y=n.y;
      if (!n.guide && n.children.length===1) {
        x=(x*2+n.parent.x+n.children[0].x)*.25;
        y=(y*2+n.parent.y+n.children[0].y)*.25;
      }
      return [x+1.31*sin(y*.092+x*.04)+.56*sin(y*.27),y+1.39*cos(x*.106-y*.03)+.53*cos(x*.26)];
    }
    for (const n of tree.nodes) {
      const p = n.parent;
      if (!p) continue;
      const start = point(p), end = point(n);
      const distance = hypot(end[0]-start[0],end[1]-start[1]);
      const count = max(1,ceil(distance*1.08));
      const radius = n.radius, sigma = sqrt(.53 + radius*radius*.52);
      const span = 2.1*sigma;
      const strength = (.19 + .56*min(1,radius/2.5)) * min(1,radius/.48) / (1.77*sigma);
      for (let j=0; j<count; j++) {
        const s=(j+.5)/count;
        const x = start[0]+s*(end[0]-start[0]), y = start[1]+s*(end[1]-start[1]);
        const g = groups[floor(191*(p.arrival + s*(n.arrival-p.arrival)))];
        const weight = strength * distance/count;
        for (let v=max(0,ceil(y-span)); v<=min(H-1,floor(y+span)); v++) {
          for (let u=max(0,ceil(x-span)); u<=min(W-1,floor(x+span)); u++) {
            const d2 = ((x-u)**2 + (y-v)**2) / (sigma*sigma);
            if (d2>4.4) continue;
            g.pos.push(u+W*v);
            g.weight.push(weight*exp(-d2));
          }
        }
      }
    }
    return groups.map(g => ({pos:Uint32Array.from(g.pos), weight:Float32Array.from(g.weight)}));
  }

  // 5. Add bloom, grain and colour after summing the signal.
  const defaultStops = [[4,5,7],[37,13,10],[134,42,15],[249,106,38],[255,193,78],[255,246,203]];
  function ramp(colors) {
    const table = new Uint8ClampedArray(1024*3);
    const stops = [0,.045,.147,.34,.65,1];
    for (let i=0, j=0; i<1024; i++) {
      const v=i/1023;
      while (j<4 && v>stops[j+1]) j++;
      const f=(v-stops[j])/(stops[j+1]-stops[j]);
      for(let c=0;c<3;c++) table[3*i+c]=colors[j][c]*(1-f)+colors[j+1][c]*f;
    }
    return table;
  }
  function make(env, { colors=defaultStops } = {}) {
    const scenes = new Map(), ctx=surface(), frame=ctx.createImageData(W,H);
    const lut=ramp(colors), signal=new Float32Array(N), grain=new Float32Array(N);
    const shades=new Uint32Array(1024), output=new Uint32Array(frame.data.buffer);
    const raw=new Uint8ClampedArray(shades.buffer);
    for(let i=0;i<1024;i++) {
      raw[4*i]=lut[3*i];raw[4*i+1]=lut[3*i+1];raw[4*i+2]=lut[3*i+2];raw[4*i+3]=255;
    }
    const random=sequence(123);
    for (let i=0;i<N;i++) grain[i]=random()+random()-1;
    const w=W/4,h=H/4, glow=new Float32Array(w*h), tmp=glow.slice();
    function soften() {
      glow.fill(0);
      for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) glow[(x>>2)+w*(y>>2)]+=signal[i]/16;
      for(let iter=0;iter<3;iter++) {
        for(let i=1;i<glow.length-1;i++) tmp[i]=.25*(glow[i-1]+glow[i+1])+.5*glow[i];
        for(let i=w;i<glow.length-w;i++) glow[i]=.25*(tmp[i-w]+tmp[i+w])+.5*tmp[i];
      }
    }
    const rgb = id => 'rgb('+colors[id].join(',')+')';
    function guides(tree) {
      ctx.fillStyle=rgb(0);ctx.fillRect(0,0,W,H);
      ctx.lineWidth=1.6;ctx.strokeStyle=rgb(2);ctx.stroke(tree.domain);
      ctx.fillStyle=rgb(2);
      for (const p of tree.sources) ctx.fillRect(p.x,p.y,1.8,1.8);
      ctx.lineCap='round';ctx.strokeStyle=rgb(4);ctx.lineWidth=4.5;
      ctx.beginPath();
      for (const n of tree.nodes) if(n.guide && n.parent) {
        ctx.moveTo(n.parent.x,n.parent.y);ctx.lineTo(n.x,n.y);
      }
      ctx.stroke();ctx.fillStyle=rgb(5);
      for(const root of Object.values(tree.roots)) {
        ctx.beginPath();ctx.arc(root.x,root.y,10,0,2*PI);ctx.fill();
      }
    }
    function expose(groups, t, cycle, still, index) {
      signal.fill(0);
      const phase=((t/cycle)%1+1)%1;
      for(let i=0;i<groups.length;i++) {
        const {pos,weight}=groups[i];
        const age=phase-.47*i/(groups.length-1);
        const gain=still ? 1 : .095 + smooth(0,.085,age)*smooth(.99,.74,phase)*(.67+.79*smooth(.65,.14,age));
        for(let k=0;k<pos.length;k++) signal[pos[k]]+=weight[k]*gain;
      }
      if(!still) soften();
      const offset=((index*11939)%N+N)%N;
      let m=offset;
      for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) {
        const j=(x>>2)+w*(y>>2), dx=(x&3)*.25,dy=(y&3)*.25;
        let halo=0;
        if(!still && j<glow.length-w-1) {
          halo=(glow[j]*(1-dx)+glow[j+1]*dx)*(1-dy)+(glow[j+w]*(1-dx)+glow[j+1+w]*dx)*dy;
        }
        const noise=grain[m++];
        if(m===N) m=0;
        const s=still ? signal[i]*1.3 : (.94*signal[i]+.94*halo)*(1+.099*noise)+noise*.024;
        output[i]=shades[min(1023,max(0,s*1023))|0];
      }
      ctx.putImageData(frame,0,0);
    }
    const api = {
      scene(name,map,options) {
        const tree=build(map,options);
        if(options && options.detector) {
          scenes.set(name,{tree,detector:options.detector(tree)});
        } else {
          if (tree.width!==W || tree.height!==H) throw Error('This map requires a detector that supports custom dimensions.');
          scenes.set(name,{tree,groups:compile(tree)});
        }
        return api;
      },
      render(g,name,opts={}) {
        const {t=0,cycle=6,view='contrast',frame:frameNo,box}=opts;
        const scene=scenes.get(name);
        if (!scene) throw Error('Unknown scene '+name);
        if (!(cycle>0)) throw Error('cycle must be positive');
        if (scene.detector) {
          scene.detector.render(g,{box:[0,0,...env.px], ...opts});
          return;
        }
        if(view==='guides') guides(scene.tree);
        else expose(scene.groups,t,cycle,view==='network',frameNo ?? Math.round(t*(env.fps||24)));
        const [x,y,w,h]=box || [0,0,...env.px], scale=min(w/W,h/H);
        g.save();
        g.fillStyle=rgb(0);g.fillRect(x,y,w,h);
        g.drawImage(ctx.canvas,x+(w-W*scale)/2,y+(h-H*scale)/2,W*scale,H*scale);
        g.restore();
      }
    };
    return api;
  }
  return { make, build };
})();
