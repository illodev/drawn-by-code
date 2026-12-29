// The last envelope returns. Its flower and the little crease under
// the stem follow the tangent of the paper through both close-ups.
const Reply=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    function petal(g,k,a,light=0){
        put(g,0,0,k,a);
        const ink='#8a6558';
        D(g,'M1 1Q4 -6 15 -6C25 -7 33 -4 32 -1Q36 3 28 5C16 9 8 3 1 1Z',
            R(g,3,-2,32,1,light?'#f0a54b':'#d18a49','#fed596',light?'#fffade':'#e9dfd2','#fffef4'),ink,.53);
        D(g,'M4 1Q18 3 32 -1Q24 6 16 4L19 3Z',light?'#fffaf0':'#cbc8cd');
        L(g,'M6 0Q15 -4 26 -3M11 1Q26 1 30 -1','#ba885686',.46);
        L(g,'M16 -5Q27 -6 30 -3M27 4L31 2','#fffbef',1.33);
        g.restore();
    }
    function daisy(g,a,release,loose=null){
        const lift=.046*cos(a-.77)+.035*sin(.49*a),r=rnd(113);
        const flower=`M0 0Q15 6 22 22M10 6Q24 6 35 1`;
        put(g,0,0,1,lift);
        E(g,20,23,23,14,'#5c32293d',.25);
        L(g,flower,'#463834',2);
        L(g,flower,'#707a3f',1.58);
        L(g,'M2 .9Q14 5 19 16','#d3c963',.53);
        D(g,'M9 5Q17 -2 23 -4L22 -2Q34 -6 40 -12C35 -3 32 -.3 26 1L29 1Q25 5 9 5Z',
            R(g,14,0,37,5,'#2c5447','#658a48','#889b4c'),'#424834',.53);
        D(g,'M14 9Q1 8 -7 18L-4 18L-10 24Q4 24 11 14L11 16Z','#628145','#544938',.5);
        L(g,'M14 3L29 -3L36 -8M20 1L22 -2M24 -1L28 -1M7 12L-7 22M2 16L4 13','#dad573',.5);
        put(g,21,19+1.32*sin(a-.91),.71,.19+.071*sin(a*.33),.65);
        for(let i=0;i<13;i++){
            const phase=i*tau/13;
            if(i===2&&release>=1)continue;
            const size=.89+.24*r(),v=phase+.07*r()+.042*sin(phase+a-.5);
            if(i===2){g.save();g.translate(5*release,7*release);}
            if(i===9&&loose)loose(g,size,v);
            else petal(g,size,v,i%3);
            if(i===2)g.restore();
        }
        E(g,.7,.5,10,9,'#77402a');
        E(g,-.1,-.28,9.3,8.5,R(g,-2,-9,4,8,'#ffec71','#fbae20','#b94d24'));
        for(let j=0;j<68;j++){
            const v=j*2.39,b=Math.sqrt(j/68)*8;
            E(g,cos(v)*b,sin(v)*b*.87,.77,1.04,['#ee6d27','#ffd345','#ffed82','#ba5a23'][j%4],v);
        }
        L(g,'M-7 -4Q-4 -9 1 -8M-5 -3L-2 -5','#fff5a4',1.16);
        g.restore();g.restore();
    }
    function letter(g,t,x,y,k,tilt,phase=0,release=0){
        const a=t*10.56+sin(t*3.13+phase*.47)*1.25+phase;
        const glide=.74+.25*cos(.4*a);
        const pitch=.057*sin(.48*a+.4);
        glow(g,x+21*k,y-2*k,k*184,'#ffb03d48');
        Mail.letter(g,t,x,y,k,tilt,glide,0,{
            phase:a,left:.89+.1*cos(t*4.44),right:.92+.08*cos(t*4.44-.64),
            pitch,yaw:.956+.037*cos(t*2.4),foreshorten:.966+.034*sin(.37*a),
            flower:(c,a)=>daisy(c,a,release)
        });
    }
    function face(g,t,px,py,k,p,sun,wind){
        const o=Movement.pose(194+24*t,t+3.3,'quay');
        const hairClock=12.1+t*.69;
        Object.assign(o.p,{turn:.039,tilt:-.14,look:.7,side:.88,open:1,effort:.09,breath:.29,
            smile:0,brow:0,awe:.2,wind,sweep:.22*sin(t*4.31)-.21*cos(6.6*t),following:true,seaLight:.34+.62*sun,t:hairClock},p);
        PortraitCel(g,c=>{
            put(c,px,py,-1,0,1);
            Stride.portrait(c,0,0,k,o);c.restore();
            c.globalCompositeOperation='source-atop';
            B(c,0,0,1600,900,R(c,px-37*k,py-18*k,px+68*k,py+56*k,
                '#24225223','#37274d42','#261b3b81','#141331b0'));
            glow(c,px-59*k,py+43*k,47*k,'#ffad371e');
            glow(c,px+29*k,py-73*k,96*k,'#72d9e928');
        });
    }
    function look(g,t,u){
        const eyes=s(.09,.31,u),arc=s(.19,.62,u),high=s(.77,.98,u),gust=s(.24,.57,u)-s(.61,1,u);
        Dusk.horizon(g,12+t,621+71*arc,-44,489,1,.91);
        // Seen from beside the ironwork just as the first fish clears it.
        put(g,31,309+61*arc,1.18);g.translate(0,-242);
        PortraitCel(g,c=>{
            Evening.masonry(c);
            c.globalCompositeOperation='source-atop';
            B(c,0,0,1600,900,'#14153c98');
        });
        Evening.lamp(g,203,231,.95,t+3);g.restore();
        // Two groups clear the lantern at different heights, just
        // ahead of the gust that makes Vera blink.
        for(let i=0;i<9;i++){
            const u=sin(9*i),k=.29+.13*cos(i*4);
            const path=i<5?[-144,713+201*u,539,93+108*u,892,182+145*u,1755,586+190*u]:
                [-158,974+181*u,793,751-312*u,975,94+217*u,1491,-181];
            Shoal.pass(g,t,i<5?-.56+i*.218:.04+(i-5)*.216,1.49+.24*u,path,k,11*i);
        }
        // The last pair carry the eye up from her shoulder to the sky.
        Shoal.pass(g,t,1.82,1.28,[-167,847,230,630,682,290,802,-196],.52,6.41);
        Shoal.pass(g,t,2.13,1.24,[-132,810,319,693,513,251,729,-167],.34,2.18);
        const px=1019+51*gust-39*high,py=410-39*arc+33*cos(t*2.25)*gust+6*sin(3.21*t);
        face(g,t,px,py,4.78-.41*arc,{
            tilt:.21-.384*arc-.121*high+.013*sin(4*t),look:-.89+1.42*eyes+.42*high,
            side:.93-.74*gust,open:Harbour.blink(t,1.35),effort:.18*(1-arc),
            breath:.16+.336*arc-.151*high,brow:-1.19+3.22*eyes-1.42*arc,
            awe:.72*eyes-.19*arc,turn:.031+.067*gust,sweep:.29*sin(5*t)-.55*gust
        },gust,.47+.51*gust);
        const path=[-519,1036,381,654,1047,566,2161,811];
        const q=t-.589,duration=1.56;
        const m=Shoal.route(q,duration,path,3);
        if(q>0&&q<duration){
            glow(g,m.x+61,m.y-107,493,'#ffdc5742');
            PortraitCel(g,c=>Shoal.fish(c,m.x,m.y,1.92,m.tilt,m.a,m.spread,true,m));
        }
        const r=rnd(416);
        for(let i=0;i<78;i++){
            const leave=.26+.77*r()**2,v=q-leave;
            const speed=502+724*r(),lift=224+627*r(),k=.74+5*r()**4;
            if(v<0)continue;
            const p=Shoal.route(leave,duration,path,3);
            const x=p.x-166+speed*v,y=p.y+68-v*lift+1048*v*v;
            if(y>932)continue;
            const tilt=Math.atan2(2096*v-lift,speed);
            E(g,x,y,k*1.41,k,'#abffe1b3',tilt);
            E(g,x+.5,y-.56*k,k,k*.37,'#fffdb3',tilt);
        }
        Dusk.flecks(g,t+1,60);
    }
    function crossing(g,t,u){
        const h=772+68*u;
        Dusk.horizon(g,14+t,h,39+104*u,294,1,.92);
        Evening.beacon(g,6.12+t,483-213*u,h-291+7*cos(t*1.74),1.01,1,.19*s(.6,.81,u));
        // A far group turns across the light. The next group rises
        // from the water below the letter, splits and clears the frame.
        const r=rnd('a procession'),a=s(.09,.91,u);
        for(let j=0;j<39;j++){
            const v=2*r()-1,w=2*r()-1;
            const start=-1.24+.111*j+.19*w,duration=1.62+.34*v;
            const k=.16+.32*r(),hue=j===8||j===22;
            const path=j%4===0?
                [1786,311+80*w,1137,556+243*v,628,118-137*v,-162,94+171*w]:
                j%3===0?
                [123+239*v,1068,594,333-318*w,1384,72+213*v,1763,586+332*v]:
                [-173,694+212*w,611,732-386*v,1392,473+195*w,1642+311*v,-201];
            Shoal.pass(g,t,start,duration,path,k,2.1*j,hue);
        }
        const x=342+727*u+68*sin(u*4.7),y=416-237*sin(PI*u)+41*sin(u*6.08)+21*cos(6.33*t);
        const k=.21+1.78*u*u;
        letter(g,t,x,y,k,-.33+.46*a+.16*sin(3*t));
        // A low silver pair, the gold fish and a late straggler.
        Shoal.pass(g,t,.11,1.49,[-315,876,604,113,1072,307,1875,773],.92,1.2);
        Shoal.pass(g,t,.33,1.49,[-315,958,693,241,1291,617,1977,34],1.23,3.8);
        Shoal.pass(g,t,.94,1.53,[-466,1146,513,306,941,812,2073,224],1.68,6.1,true);
        Shoal.pass(g,t,1.81,1.35,[-328,1168,306,578,982,883,1986,356],1.06,5);
        Dusk.flecks(g,t+4,114);
    }
    function fold(g,t,u){
        const climb=s(.07,.53,u),float=s(.28,.92,u);
        Dusk.sky(g,18+t,941,-176+82*u,523,1,.98);
        const x=956-247*climb+62*cos(2*t)-102*float;
        const y=467+62*sin(3.78*t)-71*climb+82*float;
        const k=2.57+1.92*s(-.08,.42,u)-1.04*s(.69,1,u);
        const angle=.13-.28*climb+.043*cos(4.79*t)+.165*float;
        for(let i=0;i<11;i++){
            const b=sin(i*7),k=.32+.21*cos(i*4.3);
            const path=i%3?[-201,697+315*b,572,471-236*b,979,39+327*b,1801,48-61*b]:
                [1811,349+94*b,1116,21-306*b,548,237+217*b,-217,847+129*b];
            Shoal.pass(g,t,-.85+.261*i+.09*b,1.36+.19*b,path,k,6.1*i);
        }
        Dusk.flecks(g,t+13,94);
        PortraitCel(g,c=>{
            letter(c,t+79/24,x,y,k,angle);
            c.globalCompositeOperation='source-atop';
            B(c,0,0,1600,900,R(c,x-357,y-109,x+527,y+179,'#2e38733d','#e38d1f13','#27245335'));
            glow(c,x+149,y+51,177,'#ffd64c34');
        });
        glow(g,x+114,y+21,387,'#ffae4419');
        const glint=sin(PI*s(.28,.62,u))**5;
        Harbour.gold(g,x+216,y+21,.01+glint*22);
        Dusk.flecks(g,t,29);
    }
    function visit(g,t,u){
        const lean=s(.07,.55,u),smile=s(.31,.77,u),drop=s(.7,1,u),gust=s(.65,.94,u);
        Dusk.horizon(g,19.1+t,675,51,342,1,.94);
        Shoal.glitter(g,t,441,796,232,174,'#ffcd57',307,27);
        const x=1146-73*lean+46*drop,y=370+58*lean+6*cos(4.6*t)-19*gust;
        face(g,4+t,x,y,5.21+.23*lean,{
            tilt:-.133+.244*lean+.242*drop+.006*sin(4.7*t),
            look:.43-.92*s(.01,.26,u)-.87*s(.67,.94,u),side:.84-.28*lean,
            turn:.015+.017*lean,effort:.02,open:Harbour.blink(t,1.08)*(1-.083*smile),
            awe:.39*(1-lean),smile:.87*smile,brow:1.04-1.77*smile,
            breath:.37-.31*lean+.061*sin(t*4),sweep:.26*sin(4*t)+.61*gust
        },.86-.48*gust,.43+.31*gust);
        const lx=386+37*lean-724*drop,ly=458+67*lean+28*sin(4*t)-227*drop;
        const k=1.96-.24*lean-.49*drop;
        const phase=t+158/24,release=s(.587,.676,u);
        letter(g,phase,lx,ly,k,.047+.078*sin(3.4*t)+.36*drop,0,release);
        if(release>=1){
            const v=t-2.225;
            put(g,511+151*v+60*sin(v*6.16),563+207*v+92*v*v-31*sin(4*v),1.35,v*5.7+.96,1.22+.27*sin(7*v));
            petal(g,1,0,1);g.restore();
        }
        Dusk.flecks(g,t+4.22,54);
    }
    return {look,crossing,fold,visit,petal,letter,daisy};
})();
