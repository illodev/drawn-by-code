// A cel sits on a stack of painted plates. Only plates are memoised.
const Gouache = (() => {
    const {sin, cos, floor, PI, exp, sqrt, abs, min, max, pow} = Math;
    const tau = PI * 2, {clamp, lerp: mix} = Ease;
    const s = (a,b,t) => {const x = clamp((t-a)/(b-a)); return x*x*(3-2*x)};
    const rnd = Motion.rng;
    function put(g,x,y,scale=1,a=0,sy=scale) {
        g.save(); g.translate(x,y); if(a) g.rotate(a); g.scale(scale,sy);
    }
    function alpha(g,a,fn) {
        g.save(); g.globalAlpha *= clamp(a); fn(); g.restore();
    }
    function draw(g,d,col,ink,w=1) {
        if (typeof d==='string') d=new Path2D(d);
        if(col) {g.fillStyle=col; g.fill(d)}
        if(ink) {g.lineWidth=w; g.strokeStyle=ink; g.stroke(d)}
        return d;
    }
    function stroke(g,d,c,w=1) {return draw(g,d,null,c,w)}
    function spot(g,x,y,rx,ry,c,a=0) {
        g.fillStyle=c; g.beginPath(); g.ellipse(x,y,rx,ry,a,0,tau); g.fill();
    }
    function box(g,x,y,w,h,c) { g.fillStyle=c; g.fillRect(x,y,w,h) }
    function stops(p,colors) {
        colors.forEach((v,i)=>Array.isArray(v)?p.addColorStop(...v):p.addColorStop(i/(colors.length-1),v));
        return p;
    }
    const ramp=(g,x,y,X,Y,...colors)=>stops(g.createLinearGradient(x,y,X,Y),colors);
    const halo=(g,x,y,r,...colors)=>stops(g.createRadialGradient(x,y,0,x,y,r),colors);
    function glow(g,x,y,r,c) { box(g,x-r,y-r,2*r,2*r,halo(g,x,y,r,c,c.slice(0,7)+'00')) }
    function plate(key,x,y,w,h,k,fn) {
        return Motion.sprite('breeze/'+key,{x,y,w,h},k,g=>{
            g.lineCap='round';g.lineJoin='round';fn(g);
        });
    }
    // A tileable value field shared by sky, pigment and stone.
    const dice=rnd(505), table = Float32Array.from({length:65536},()=>dice()-.5);
    function noise(x,y) {
        const a=floor(x), b=floor(y);
        let u=x-a,v=y-b;
        u=u*u*(3-2*u);v=v*v*(3-2*v);
        const i=a&255,j=(a+1)&255,k=(b&255)*256,l=((b+1)&255)*256;
        return mix(mix(table[k+i],table[k+j],u),mix(table[l+i],table[l+j],u),v);
    }
    function fbm(x,y) {
        let n=0,f=1;
        for(let i=0;i<6;i++) {
            n+=f*noise(x,y);
            const u=1.84*x+.94*y; y=1.84*y-.94*x;x=u; f*=.54;
        }
        return n;
    }
    // Bristle marks. Asymmetric endpoints give a different cut on either side.
    function dab(g,x,y,w,h,col,angle=-.41) {
        const a=cos(angle),b=sin(angle),u=w*a,v=w*b,m=-b*h,n=a*h;
        g.fillStyle=col;
        g.beginPath();
        g.moveTo(x-u,y-v);
        g.lineTo(x-u*.56-m*.84,y-v*.56-n*.84);
        g.lineTo(x+u*.44-m,y+v*.44-n);
        g.lineTo(x+u+m*.52,y+v+n*.52);
        g.lineTo(x+u*.24+m*.42,y+v*.24+n*.42);
        g.lineTo(x+u*.39+m*.93,y+v*.39+n*.93);
        g.lineTo(x-u*.69+m*.52,y-v*.69+n*.52);
        g.closePath();g.fill();
    }
    function scumble(g,radius,paint=1) {
        const {width:w,height:h}=g.canvas;
        g.save();g.resetTransform();
        const src=g.getImageData(0,0,w,h),dst=g.createImageData(w,h);
        const a=src.data,b=dst.data;
        for(let y=0,d=0;y<h;y++)for(let x=0;x<w;x++,d+=4){
            const f=noise(x*.28,y*.36+x*.073),e=noise(x*.076+2,y*.094);
            const u=noise(x*.11,y*.16)+.53*f,v=noise(x*.15+12,y*.18+6)+.6*e;
            const i=clamp(floor(x+radius*u+.5),0,w-1),j=clamp(floor(y+radius*v+.5),0,h-1);
            const q=(j*w+i)*4;
            const lift=(f*10+e*7+u*5+v*5)*paint;
            b[d]=a[q]+lift;b[d+1]=a[q+1]+lift;b[d+2]=a[q+2]+lift;b[d+3]=a[q+3];
        }
        g.putImageData(dst,0,0);g.restore();
    }
    // A soft broken wash over the cels. Keep the grain still in screen space.
    function finish(g) {
        plate('tooth',0,0,1600,900,1.2,c=>{
            const w=c.canvas.width,h=c.canvas.height,pix=c.createImageData(w,h),data=pix.data;
            const r=rnd('fibre');
            for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i+=4) {
                const f=(r()+r()-1)*9+noise(x*.22,y*.26)*5+noise(x*.036,y*.04)*4;
                data[i]=f>0?255:24; data[i+1]=f>0?249:22;data[i+2]=f>0?218:58;
                data[i+3]=abs(f);
            }
            c.putImageData(pix,0,0);
            box(c,0,0,1600,900,halo(c,845,418,996,'#fcedbb00',[.63,'#194e6200'],'#1e254733'));
        }).draw(g);
    }
    return {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm,dab,scumble,finish};
})();
