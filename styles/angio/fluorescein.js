// Expose an Angio tree using its segments and a lighting model.
// The detector needs only numerical parameters and the generated tree.
Angio.fluorescein = function (settings) {
  return function prepare(tree) {
    const {width:W,height:H,nodes}=tree, N=W*H;
    const {PI, sin, cos, sqrt, floor, exp, hypot, min, max, abs}=Math;
    const plate=document.createElement('canvas');
    plate.width=W; plate.height=H;
    const ctx=plate.getContext('2d',{alpha:false});
    const frame=ctx.createImageData(W,H), rgb=frame.data;
    let seed=217853;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const table=Float32Array.from({length:65536},()=>rand()*2-1);
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    function noise(x,y) {
      const u=floor(x),v=floor(y), a=smooth(x-u),b=smooth(y-v);
      const i=(u&255)+256*(v&255), j=((u+1)&255)+256*(v&255);
      return mix(mix(table[i],table[j],a),mix(table[(i+256)&65535],table[(j+256)&65535],a),b);
    }
    const field=()=>new Float32Array(N);
    const background=new Float32Array(N*3), disc=field(), grain=field(), mask=field(), tissue=field();
    const [ox,oy]=settings.disc, [cx,cy,radius]=settings.field;
    function light(x,y,infield) {
      const f=settings.photometry.terms(x,y,infield);
      const co=infield?settings.exposure.inner:settings.exposure.outer;
      let v=[0,0,0];
      for(let j=0;j<f.length;j++) if(f[j]) for(let c=0;c<3;c++) v[c]+=f[j]*co[j][c];
      return v;
    }
    for (let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) {
      const r=hypot(x-cx,y-cy);
      const dx=x-ox,dy=y-oy, d=hypot(dx,dy*1.14);
      const v=noise(x/20,y/16),w=noise(x/7,y/7),f=noise(x/3,y/3);
      const iris=smooth(.52+(radius-r+.55*v+.32*w)/3.2);
      const lightDisk=exp(-d*d/2200);
      const inside=iris>0 ? light(x+lightDisk*(v*3+w),y+lightDisk*(3*w+v*1.5),true) : [0,0,0];
      const outside=iris<1 ? light(x,y,false) : [0,0,0];
      mask[i]=iris;
      disc[i]=lightDisk*90;
      for(let c=0;c<3;c++) background[i*3+c]=mix(outside[c],inside[c],iris);
      const angle=Math.atan2(dy,dx);
      const streak=noise(angle*58+d*.016,d*.035);
      const mottling=4.7*v+4.9*w+3.9*f+3.3*noise(x/32,y/34)+3.6*streak*exp(-d*d/26000);
      const aperture=smooth((43+2.7*v+w*1.1+.77*streak-d)/5.7);
      let shine=aperture*(15+4.4*streak+2*w);
      if(d<120) for(const [x0,y0,rx,ry,L] of settings.patches) {
        shine+=L*exp(-(((dx+1.6*v-x0)/rx)**2+((dy+1.3*w-y0)/ry)**2));
      }
      tissue[i]=(.29+.71*iris)*mottling*(.62+.0048*min(130,inside[1]))+shine;
      // Print grain and fine modulation from the scanned print.
      const rough=rand()+rand()+rand()-1.5;
      const corr=sin(2*PI*x*.407 + 1.7*noise(x/13,y/19)+.043*y);
      const spot=exp(-(((x-settings.macula[0])/73)**2+((y-settings.macula[1])/57)**2));
      const strength=.64+.43*smooth((98-inside[1])/33)+.63*spot;
      const raw=(rough*9+4.3*corr+noise(x/.96,y/2.5)*5);
      grain[i]=raw*strength*(.68+.26*iris+.44*noise(x/54+38,y/77+3))*(1-.58*lightDisk);
    }
    // Project calibre as the lumen width. Compute a light profile
    // along the edges to preserve local contrast.
    const main=field(),falloff=field(),fine=field(), arrivals=field();
    let lastWidth=NaN;
    function raster(width) {
      main.fill(0);falloff.fill(0);fine.fill(0);arrivals.fill(0);
      for(const node of nodes) {
        const p=node.parent;
        if(!p) continue;
        const px=p.x+.78*noise(p.x/9,p.y/7),py=p.y+.76*noise(p.x/7+75,p.y/8);
        const vx=node.x+.78*noise(node.x/9,node.y/7)-px;
        const vy=node.y+.76*noise(node.x/7+75,node.y/8)-py;
        const l2=vx*vx+vy*vy;
        if(!l2)continue;
        const measured=node.width!==undefined;
        const distance=hypot(node.x-ox,node.y-oy);
        const inner=1-smooth((distance-20)/35);
        const fades=settings.fades.has(node.track);
        const R=width*(measured?node.width*.49:node.radius*.81)*(1-.44*inner);
        const value=measured?node.density*(1-(fades ? .68 : .04)*inner):min(14,node.radius*13);
        const span=R+3.1;
        const x0=max(0,floor(min(node.x,p.x)-span)),x1=min(W-1,Math.ceil(max(node.x,p.x)+span));
        const y0=max(0,floor(min(node.y,p.y)-span)),y1=min(H-1,Math.ceil(max(node.y,p.y)+span));
        for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
          const i=y*W+x;
          if(!mask[i])continue;
          const a=min(1,max(0,((x-px)*vx+(y-py)*vy)/l2));
          const dx=x-px-a*vx,dy=y-py-a*vy;
          const d=sqrt(dx*dx+dy*dy);
          const jitter=.4*noise(x/6,y/6)+.32*noise(x/2.7+6,y/2.7);
          const edge=d-R+jitter;
          if(edge>2.95)continue;
          const core=(1-smooth(.5+edge/2.8))*min(1,R*1.7);
          const gain=core*value;
          if(measured) {
            if(gain>main[i]) {main[i]=gain;arrivals[i]=mix(p.arrival,node.arrival,a)}
            falloff[i]=max(falloff[i],.26*value*exp(-.8*(edge-1.08)**2));
          } else if (gain>fine[i]) {
            fine[i]=gain;
            if(main[i]===0)arrivals[i]=mix(p.arrival,node.arrival,a);
          }
        }
      }
      lastWidth=width;
    }
    function render(target,options={}) {
      const {width=1, vessels=1, glow=1, texture=1, detail=1, time=1, view='plate'}=options;
      if(width!==lastWidth)raster(width);
      for(let i=0;i<N;i++) {
        const k=i*3;
        const x=i%W,y=floor(i/W);
        const dx=(x-ox)/47,dy=(y-oy)/40;
        const d=dx*dx+dy*dy;
        const underDisc=1-smooth((d-.59)/1.32);
        const strength=main[i];
        const rim=dx>.45 && dx<1.6 && dy>0 && dy<1.2 ?
          smooth(1-abs(dy-.61*dx)*4)*smooth(1-abs(dx-.92)*2.1) : 0;
        const shade=mix(1,-1.06,max(underDisc,rim));
        const onset=time>=1 ? 1 : smooth((time-.87*arrivals[i])/.13);
        const branch=(strength*shade-falloff[i]*(1-underDisc)*(1-min(1,strength*.1)));
        const micro=fine[i]*detail*(1-min(1,strength*.12))*(1-.78*underDisc);
        const exposed=onset*mask[i]*(branch+micro)*vessels;
        const response=exposed*(1+.018*grain[i]+.013*min(8,max(-8,tissue[i]))) + (glow-1)*disc[i]+tissue[i]+grain[i]*texture;
        if(view==='network') {
          const raw=mask[i]*onset*(strength+micro)*5;
          rgb[4*i]=rgb[4*i+1]=rgb[4*i+2]=raw;
        } else {
          rgb[4*i]=background[k]+response;
          rgb[4*i+1]=background[k+1]+response;
          rgb[4*i+2]=background[k+2]+response*1.02;
        }
        rgb[4*i+3]=255;
      }
      ctx.putImageData(frame,0,0);
      const [x,y,w,h]=options.box || [0,0,W,H];
      const s=min(w/W,h/H);
      target.drawImage(plate,x+(w-W*s)*.5,y+(h-H*s)*.5,W*s,H*s);
    }
    return {render};
  };
};
