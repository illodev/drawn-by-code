// The same strip of turf is visible from nose distance to the widest view.
// q is distance along the ridge in Brizna's units. X and Y are whale units.
const Ridge=(()=>{
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {field,blade,flower}=Valley;
    const k=.123,origin=1127,tile=612,distance0=3234;
    const X=q=>origin+q*k;
    const top=x=>315+.00054*(x-932)**2+11*sin(x*.01);
    const Y=x=>{
        const bank=top(x)-21+1.31*sin(x*.043)+.63*sin(x*.089)+.27*sin(.151*x);
        const verge=mix(bank,324-.038*(x-729),s(620,703,x)*(1-s(750,871,x)));
        return mix(verge,302+.057*(x-1127),s(1044,1112,x)*(1-s(1145,1215,x)));
    };
    const ground=q=>(Y(X(q))-300)/k;
    const taper=q=>s(-5195,-4820,q)*(1-s(368,615,q));
    const shade=q=>s(-2700,-2030,q)*(1-s(-1530,-710,q));
    // Here the canopy shadow breaks into smaller pools of warm light.
    const dapple=(x,y)=>.5+.32*sin(.017*x+.032*y)+.72*noise(x*.007,y*.016)+.36*noise(x*.033,y*.035);
    function sod(c,start){
        const r=rnd(start+41032);
        const base=x=>ground(start+x);
        const paint=(x,y,u)=>field[clamp(floor(7.25-5.62*u+1.74*noise(x*.052,y*.082)
            +2.8*noise(x*.009,y*.022)-3.47*shade(x)*dapple(x,y)+r()*1.7),0,9)];
        const a=new Path2D();
        for(let x=-3;x<=tile+3;x+=3) {
            const y=base(x)-79*taper(x+start);
            if(x===-3)a.moveTo(x,y);else a.lineTo(x,y);
        }
        for(let x=tile+3;x>=-3;x-=3){
            const q=x+start;
            a.lineTo(x,base(x)+taper(q)*(267+42*noise(.018*q,8)+29*noise(.063*q,5)));
        }
        a.closePath();
        draw(c,a,ramp(c,0,base(tile/2)-90,0,base(tile/2)+270,'#d7dc5c','#87a343','#4a7434','#183f38'));
        for(let j=0;j<14720;j++) {
            const x=r()*tile,q=start+x,u=j/14720,f=taper(q);
            const y=base(x)+f*(-74+u*(355+29*noise(.014*q,8)))+r()*7;
            const col=paint(q,y,u),sz=(2.6+(17+29*u)*r()**1.5)*f;
            const tilt=.49+.23*sin(.021*q+y*.028)+.53*(r()-.47);
            if(u>.84 || j%4===0) {
                dab(c,x,y,1+r()*10*f,1+r()*4*f,u>.87?field[floor(r()*4)]:col,(-.57-.56*r())*(u>.87?-1:1));
            } else {
                blade(c,x,y,sz,sz*(.046+r()*.13),tilt,col);
                if(j%6===0)dab(c,x+tilt*sz,y-sz,1+r()*6,1.3,paint(q,y,u-.31),-.65);
            }
        }
        for(let i=0;i<41;i++){
            const x=r()*tile,y=base(x)-62+214*r(),z=.09+.39*r(),f=taper(start+x);
            const hue=r()>.4?'#fffbd9':r()>.42?'#ffd43e':'#ffb573';
            for(let j=0;j<15;j++){
                const w=x+r()*83-40,v=y+(r()-.5)*36;
                dab(c,w,v,1+r()*2.2,1.1,hue,-.31);
                if(j%6===0&&f>.3)flower(c,w,v,(21+r()*31)*z,hue,.45+r()*.21,z*f);
            }
        }
        for(let j=0;j<640;j++){
            const x=r()*tile,q=start+x,f=taper(q),w=3+8*r(),y=base(x)+f*(265+43*r()+noise(q*.016,8)*31);
            const a=.5+1.1*r(),col=field[floor(r()*4.6)];
            dab(c,x,y,w*1.6,w*.84,col,a);
            dab(c,x+2,y-2,w,w*.6,'#71933785',a);
        }
        scumble(c,1.24,1.24);
    }
    function wind(q,t){
        return .43+.17*sin(2.94*t-q*.012)+.105*sin(4.3*t-q*.021)+.083*sin(t*4.9-q*.006)
           +.31*exp(-((q+3385-(t-3.68)*1354)**2)/105000);
    }
    function meadow(g,t,viewX,zoom,front,runner,lift) {
        const lo=max(-8,floor(((viewX-964/zoom-origin)/k-145)/tile));
        const hi=min(0,floor(((viewX+964/zoom-origin)/k+145)/tile));
        for(let i=lo;i<=hi;i++){
            const start=i*tile,r=rnd(7485+i+Number(front)*120);
            put(g,start,0);
            if(!front) {
                // Keep each plate's extent small, including the steep rear slope.
                const y0=min(ground(start),ground(start+tile),ground(start+tile*.5))-232;
                plate('sod'+i,-120,y0,tile+240,990,1.25,c=>sod(c,start)).draw(g);
            }
            const n=front?295:156;
            for(let j=0;j<n;j++){
                const x=r()*tile,q=x+start,f=taper(q),z=.41+r()*.6;
                const y=ground(q)+f*(front?11+204*r():-65+51*r());
                const depth=(y-ground(q))/227;
                const h=f*(front?(20+(31+109*depth)*r()**1.6):(28+114*r()**2))*z;
                const hit=exp(-(((runner-q+49)/99)**2))*exp(-lift*.035);
                const tilt=wind(q,t)+.58*(r()-.5)+.46*hit;
                const color=field[clamp(floor((front?4.7-5*depth:4)+r()*5-1.6*shade(q)),0,9)];
                blade(g,x,y,h*(1-.57*hit),z*(1.9+r()*(front?7:4.7)),tilt,color);
                if(!front && j%4===0){
                    const a=x+h*tilt,b=y-h;
                    stroke(g,`M${a} ${b}l${16*z} ${-12*z}`,'#ded664',.85*z);
                    for(let m=0;m<7;m++)dab(g,a+m*z*2.7,b-m*z*2.1,4.6*z,1.69*z,m%2?'#e4be4d':'#fff197',-.42-.41*(m%2));
                }
            }
            if(front){
                const m=rnd(i+'clumps');
                for(let j=0;j<244;j++) {
                    const x=m()*tile,q=start+x,f=taper(q),u=m(),y=ground(q)+f*(6+u*194);
                    const h=(10+u*75)*(.66+.54*m())*f;
                    const col=field[clamp(floor(3.9-4*u+2.7*m()),0,8)];
                    blade(g,x,y,h,1+m()*5.6,wind(q,t)+u*.14,col);
                }
            }
            if(front){
                const m=rnd(i+'tips');
                for(let j=0;j<258;j++){
                    const x=m()*tile,q=start+x,f=taper(q),u=m(),y=ground(q)+f*(5+19*u);
                    const h=(4+17*m())*f;
                    const col=field[clamp(floor(2+4*m()+noise(q*.022,3.8)*3),1,7)];
                    blade(g,x,y,h,1+m()*1.37,wind(q,t)+u*.14,col);
                }
            }
            const stems=front?26:9;
            for(let j=0;j<stems;j++){
                const orig=r()*tile;
                const x=orig+(front&&abs(start+orig+distance0+71)<63?-87:0),q=start+x,depth=front?r()**.59:0;
                const y=ground(q)+(front?52+depth*184:-32);
                const z=(front?.62+depth*.98:.48)*(.72+r()*.99)*taper(q);
                const clearance=(1-s(36,183,abs(q+distance0)))+(1-s(38,121,abs(q)));
                const h=(33+r()*93)*z*(1-.66*clearance),lean=wind(q,t)+r()*.47-.23;
                const col=['#fffadc','#ffcd38','#e8602b','#fff5dc','#ffd43e'][floor(5*r())];
                if(z<.03)continue;
                const blur=depth>.83&&j%3===0;
                if(blur){g.save();g.filter=`blur(${min(3,zoom*.215)}px)`}
                flower(g,x,y,h,col,lean,z);
                if(blur)g.restore();
            }
            g.restore();
        }
    }
    function shadow(g,x,y,a,h){
        put(g,x-26,y,1,a,.127);
        alpha(g,.98*exp(-h*.009),()=>spot(g,-24,13,213,143,halo(g,-23,14,174,'#0e3630f2','#183e2dba','#253c2500')));
        g.restore();
    }
    function roots(g,t,scale,focus){
        for(let j=0;j<53;j++){
            const x=548+j*11.83+4.3*sin(38*j);
            if(abs(x-focus)*scale>1430)continue;
            const h=11+31*(.5+.5*cos(j*2.67));
            Water.fern(g,x,Y(x)+27,42+18*sin(22*j),t,j+812,h/57);
        }
    }
    return {k,origin,X,Y,top,ground,shade,meadow,roots,shadow};
})();
