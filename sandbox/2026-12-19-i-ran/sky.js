// The First Breeze’s procedural cloud light, re-staged for the Levant coast.
// Painted cloud volumes. Each surfel sees both the overlying light and
// the cast shadows of neighbouring towers. Noise is fixed to the paint.
const LevantSky=(()=>{
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm}=Gouache;
    function vault(g) {
        const {width:w,height:h}=g.canvas, pic=g.createImageData(w,h),p=pic.data;
        for(let j=0,q=0;j<h;j++) for(let i=0;i<w;i++,q+=4){
            const x=i-300,y=j-150, a=clamp(.04+y/893);
            const dry=noise(x*.15,y*.25+0.058*x);
            const u=fbm(x*.006,(y+x*.32)*.037);
            const m=fbm(.003*x,.007*y+.0019*x);
            const z=u+dry*.09+.56*m+.18*sin(y*.048+x*.018);
            const wisp=(s(.27,.53,z)*.28+s(.53,.87,z)*.60)*(1-s(182,525,y))*(.45+.49*s(.03,.46,m));
            const pigment=6*m+3*u+2*dry+4*a;
            p[q]=mix(16+191*a**1.75,243,wisp)+pigment;
            p[q+1]=mix(102+125*a**.72,244,wisp)+pigment;
            p[q+2]=mix(181+58*a**.61,238,wisp)+pigment;
            p[q+3]=255;
        }
        g.save();g.resetTransform();g.putImageData(pic,0,0);g.restore();
    }
    function banks(g,palette,drift) {
        const {width:w,height:h}=g.canvas;
        const r=rnd(387), depth=new Float32Array(w*h), zScale=.98;
        function ball(x,y,z,R,b,level) {
            const rx=R,ry=R*b,ilo=max(0,floor(x-rx)),ihi=min(w-1,floor(x+rx));
            for(let j=max(0,floor(y-ry));j<=min(h-1,y+ry);j++) {
                const b0=1-((j-y)/ry)**2;
                for(let i=ilo;i<=ihi;i++){
                    const d=b0-((i-x)/rx)**2;
                    if(d<=0)continue;
                    const v=z+sqrt(d)*R*zScale,idx=j*w+i;
                    if(v>depth[idx])depth[idx]=v;
                }
            }
            if(level>0)for(let k=0;k<(level===3?17:level===2?9:5);k++){
                const q=tau*r(),a=.56+.41*r(),d=R*a;
                ball(x+cos(q)*d,y+sin(q)*d*b,z+R*(sqrt(1-a*a)*.69+.02*r()),R*(.13+r()*.29),.72+.43*r(),level-1);
            }
        }
        function cloud(x,y,radius,b=.88) { ball(x+335,y+(180),r()*38+28,radius,b,3) }
        if(drift){
            for(const [x,y,a,b] of drift)cloud(x-335,y-180,a,b);
        }else{
            for(const a of [[-194,105,192],[83,166,135],[55,330,197],[275,293,97],
                 [172,308,113],[312,451,124],[490,485,84],[530,459,48],[709,545,44],
                 [1220,477,57],[1349,432,82],[1539,375,161],[1714,320,172],
                 [1812,150,108],[1980,90,134]]) cloud(...a);
            for(let x=-245;x<2050;x+=110)cloud(x,556+r()*51,46+66*r(),.53);
        }
        const img=g.createImageData(w,h),p=img.data;
        const reach=(i,j)=>depth[clamp(i,0,w-1)+w*clamp(j,0,h-1)];
        const shades=palette??[[94,138,192],[132,172,212],[177,203,225],[220,228,231],[255,246,218],[255,255,242]];
        for(let j=0,q=0;j<h;j++)for(let i=0;i<w;i++,q+=4) {
            if(depth[j*w+i]===0 && !reach(i,j+14)&&!reach(i+14,j)&&!reach(i-14,j)&&!reach(i,j-14))continue;
            const a=fbm(i*.024,j*.025),b=fbm(i*.018+32,j*.019+91),f=fbm(i*.108,j*.127);
            const x=floor(i+16*b+6*f+.5),y=floor(j+18*a+5*f+.5);
            const z=reach(x,y);
            if(!z)continue;
            let sun=0,occ=0;
            for(const d of [4,11,26,54,104]) {
                const u=reach(x+floor(.58*d),y-d);
                const slope=clamp((z-u)/d,-1.7,1.3);
                sun+=slope*.2;
                occ=max(occ,clamp((u-z-5)/d-.38));
            }
            const n=clamp(.555+sun*.48-.28*occ+f*.112+a*.071+b*.065-.05);
            const lum=clamp(n*.45+.21*s(.43,.58,n)+.18*s(.61,.72,n)+.16*s(.81,.87,n));
            const t=lum*4.999,i0=floor(t),u=t-i0;
            const fog=.06+s(380,840,j-180)*.37;
            for(let k=0;k<3;k++)p[q+k]=mix(mix(shades[i0][k],shades[i0+1][k],u),(palette?shades[2]:[150,198,219])[k],fog)+3*f;
            p[q+3]=255*clamp(.94+.068*f);
        }
        g.save();g.resetTransform();g.putImageData(img,0,0);g.restore();
    }
    function sky(g,t,x=0,h=560){
        put(g,0,0,1,0,h/560);
        plate('port-blue',-300,-150,2260,880,1,vault).draw(g);
        put(g,-x-7*t,0);
        plate('port-clouds',-335,-180,2350,990,1,banks).draw(g);
        g.restore();g.restore();
    }
    sky.banks=banks;
    return sky;
})();
