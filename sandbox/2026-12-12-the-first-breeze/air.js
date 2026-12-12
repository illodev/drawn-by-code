// Painted cloud volumes. Each surfel sees both the overlying light and
// the cast shadows of neighbouring towers. Noise is fixed to the paint.
const Air=(()=>{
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
            p[q]=mix(24+131*a**1.72,243,wisp)+pigment;
            p[q+1]=mix(86+100*a**.67,244,wisp)+pigment;
            p[q+2]=mix(157+62*a**.57,238,wisp)+pigment;
            p[q+3]=255;
        }
        g.save();g.resetTransform();g.putImageData(pic,0,0);g.restore();
        const pearl=ramp(g,995,34,1068,189,'#fff8d2','#ffedb9');
        alpha(g,.88,()=>{
            draw(g,'M1018 42 A76 76 0 1 0 1124 136 A70 70 0 1 1 1018 42',pearl);
            spot(g,1185,87,12.5,12.5,pearl);
            glow(g,1185,87,32,'#ffffcd44');
        });
    }
    function banks(g,front) {
        const {width:w,height:h}=g.canvas;
        const r=rnd(front?34782:28733), depth=new Float32Array(w*h), zScale=.98;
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
        function cloud(x,y,radius,b=.88) { ball(x+335,y+(front?-494:180),r()*38+28,radius,b,3) }
        if(!front){
            for(const a of [[-98,86,149],[54,182,155],[100,360,198],[260,419,113],
                [456,449,88],[568,486,58],[697,448,102],[810,478,54],[1410,355,106],
                [1564,287,156],[1689,121,145],[1834,343,210],[1956,316,110],[1207,441,76],
                [996,490,49],[11,507,179],[1657,557,221]]) cloud(...a);
            for(let x=-245;x<2050;x+=140){
                cloud(x,565+r()*71,81+83*r(),.65);
                cloud(x,707+r()*100,114+r()*96,.59);
            }
        } else {
            for(let x=-144;x<2440;x+=169)cloud(x,877+78*sin(x*.006)+r()*60,r()*92+136,.78);
            cloud(195,758,119);cloud(1510,792,139);cloud(1953,817,92);
        }
        const img=g.createImageData(w,h),p=img.data;
        const reach=(i,j)=>depth[clamp(i,0,w-1)+w*clamp(j,0,h-1)];
        const shades=front?[[83,113,166],[126,147,193],[169,180,212],[224,204,217],[255,220,192],[255,248,216]]:
            [[77,115,171],[105,143,199],[161,178,210],[210,207,225],[255,219,192],[255,245,219]];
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
            const n=clamp(.555+sun*.48-.28*occ+f*.112+a*.071+b*.065+(front?.02:-.064));
            const lum=clamp(n*.45+.21*s(.43,.58,n)+.18*s(.61,.72,n)+.16*s(.81,.87,n));
            const t=lum*4.999,i0=floor(t),u=t-i0;
            const fog=front?.04:.045+s(380,840,j-180)*.37;
            for(let k=0;k<3;k++)p[q+k]=mix(mix(shades[i0][k],shades[i0+1][k],u),[150,198,219][k],fog)+3*f;
            p[q+3]=255*clamp(.94+.068*f);
        }
        g.save();g.resetTransform();g.putImageData(img,0,0);g.restore();
    }
    function sky(g,t,scroll,ascent) {
        const rise=ascent*40;
        put(g,-.116*scroll-51*s(6.7,14,t),rise*.23-26*s(8,15,t));
        plate('blue',-300,-150,2260,1170,1,vault).draw(g);
        g.restore();
        put(g,-.47*scroll-3.6*t,14-rise*1.65);
        plate('anvils',-335,-180,2350,1230,1,c=>banks(c,false)).draw(g);
        g.restore();
        // Distant crags move more slowly than those under the flight path.
        for(const [id,x,y,k,m,z] of [[7,890,380,.27,.54,.73],[4,1865,262,.39,.42,1.14],
            [17,295,258,.62,.155,.96],[3,2009,457,1.22,.22,1.78],[6,8,425,1.23,.23,.55],
            [71,486,249,.245,.49,.78],[9,2275,422,.98,.17,2.03]]) {
            const X=x-z*(scroll*.78+t*3.13),Y=y+rise*z*.81+5*sin(.7*t+id);
            if(X> -220*k&&X<1600+220*k)Valley.rock(g,id,X,Y,k,m,t);
        }
    }
    function low(g,t) {
        const v=t-12.5;
        put(g,54-68*v,37+19*sin(.35*v)+465*(1-s(-.6,4.35,v)));
        plate('foam',-335,494,2730,580,1,c=>banks(c,true)).draw(g);
        g.restore();
    }
    return {sky,low};
})();
