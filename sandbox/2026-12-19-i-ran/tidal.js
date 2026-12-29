// The shore is low enough to catch the light twice. The mirror is drawn
// anew at the render scale so the passage of the lamp can reveal a face.
const Tide=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    function stone(c,r,x,y,w,h){
        put(c,x,y,(r()<.4?-1:1)*w/100,(r()-.53)*.29,h/80);
        const ink='#283e50',a=25*r()-15,b=23*r()-13;
        const slant=(r()-.55)*.51;
        c.transform(1,0,slant,1,0,0);
        E(c,-16,-4,120,23,'#0e50576c');
        const rock=`M-103 -15L-95 -29L${-66+a} -39L-62 ${-55+b}L${-13+a} ${-81+.45*b}L${19+.5*b} -74
            L${34+b} -78L76 ${-52+a}L84 -30L102 -9L87 0L42 2L8 9L-43 7L-76 2L-96 2Z`;
        const under=r()>.5;
        c.save();c.clip(D(c,rock,R(c,-13,-76,-8,2,under?'#748a91':'#758485','#425669','#223e4c'),ink,1.3));
        D(c,'M-86 -34L-74 -59L-13 -82L54 -78L78 -47L35 -57L7 -41L-22 -35L-45 -44Z',
            under?'#9ea398':'#b89f80');
        if(r()>.3)D(c,'M-55 -55L-12 -76L54 -76L41 -69L17 -70L-7 -61L-3 -65L-44 -52Z','#e7c696');
        D(c,'M8 11L7 -40L34 -57L15 -36L26 -23L28 -26L32 -13L71 -29L58 -18L74 0L23 10Z','#354f5a');
        D(c,'M-99 -31L-47 -40L-57 -21L-45 -28L-41 -11L-12 3L-2 -18L-4 18L-97 11Z','#1b334558');
        D(c,'M38 -58L49 -31L66 -34L59 -24L84 -30L76 -50Z','#939782');
        L(c,'M-47 -43L-43 -28L-38 -25L-31 1M-35 -60L-15 -54L7 -40M71 -26L55 -18L53 -8',ink,1.3);
        for(let i=0;i<130;i++){
            const px=r()*204-102,py=r()*90-80;
            dab(c,px,py,1+7*r()**4,.38+1.6*r(),r()>.5?'#ffebc14f':'#0e224858',r()>.69?1.24:-.3);
        }
        for(let j=0;j<12;j++){
            const px=r()*150-77,py=r()*54-68;
            for(let i=0;i<9;i++){
                dab(c,px+13*r(),py+5*r(),1+5*r(),1.5,r()>.5?'#b9ae5a63':'#364b346a',r()-.54);
            }
        }
        for(let i=0;i<21;i++){
            const px=-87+r()*180,py=-18+r()*22;
            E(c,px,py,1.8+r(),1.45,'#102d41',-.65);
            E(c,px+.6,py-.76,1.15,.66,r()>.52?'#6e8995':'#e2cb94',-.5);
        }
        c.restore();
        L(c,'M-48 5L-28 7L-9 7M29 5L56 2M77 2L91 -2','#b9eed878',1.19);
        c.restore();
    }
    function weed(c,r,x,y,h){
        for(let i=0;i<16;i++){
            const dx=(r()-.53)*h,dy=-(.13+r()*.81)*h,w=h*(.04+r()*.082);
            D(c,`M${x} ${y}q${dx*.27-w} ${dy*.5} ${dx} ${dy}q${w-dx*.74} ${-dy*.5} ${-dx} ${-dy}`,
                ['#184c46','#2b7161','#7f983b','#98a540','#3d7343'][i%5]);
            if(i%3===0)dab(c,x+dx,y+dy,w*.48,w*.32,'#f9d56d');
        }
    }
    function daisy(g,x,y,k,a){
        put(g,x,y,k,a);
        E(g,-4,5,21,17,'#0b586672');
        for(let i=0;i<9;i++){
            const v=i*tau/9;
            E(g,12*cos(v),12*sin(v),10,4.76,i%3?'#fffbd9':'#ffe6b4',v);
        }
        E(g,0,1,7.9,6.4,'#ce6d2b');E(g,1,-1,6.5,5,'#ffb934');
        E(g,2,-3,2.4,1.2,'#fff688');g.restore();
    }
    function foam(g,t,y,a){
        const edge=x=>y+17*sin(.009*x+t*2)+7*sin(.023*x+.63*t)+26*noise(x*.007,t*.56)+10*noise(x*.047,t);
        let path='M-10 '+y;
        for(let x=-8;x<1621;x+=5)path+=`L${x} ${edge(x)}`;
        const r=rnd('surf');
        alpha(g,a,()=>{
            D(g,path+`V${y-47}H-10Z`,R(g,0,y-47,0,y+19,'#ecfff000','#e7fff0a6'));
            L(g,path,'#fffdea',3.3);
            for(let j=0;j<620;j++){
                const x=r()*1616,h=r(),v=edge(x);
                dab(g,x,v-18*h+18*sin(t*4+h*18)*r(),1+14*r()**2,1+3*r(),j%3?'#fffdefb0':'#95efe5',.06);
            }
        });
    }
    function rim(g,wide){
        plate('strand/'+wide,-120,-130,1900,1160,1.34,c=>{
            const r=rnd(wide?741:852);
            if(wide){
                for(const [x,y,w,h] of [[145,436,320,154],[347,490,190,103],[1480,486,336,199],
                    [1229,494,139,92],[894,417,97,42],[632,398,70,42],[56,565,243,156],[1689,628,257,194]])
                    stone(c,r,x,y,w,h);
            }
            for(let i=0;i<47;i++){
                const z=i/47*tau,rad=.94+.21*r()+.049*cos(7*z);
                const x=805+860*cos(z)*rad;
                let y=524+510*sin(z)*rad;
                if(wide&&y<665)continue;
                stone(c,r,x,y,72+153*r(),57+r()*116);
                if(!wide && i%4===0)weed(c,r,x*.965,y+10,47+r()*57);
            }
            for(const side of [0,1]){
                const x=side?1570:30;
                for(let j=0;j<10;j++){
                    const y=r()*220+790;
                    stone(c,r,x+(r()-.5)*422,y,100+r()*127,65+95*r());
                    weed(c,r,x+(r()-.5)*309,y,42+r()*100);
                }
            }
            if(!wide){
                for(let j=0;j<11;j++)weed(c,r,1160+322*r(),30+92*r(),59+75*r());
                // Shells and a small star above the waterline.
                put(c,237,765,1,.41);
                for(let i=0;i<5;i++){
                    c.rotate(tau/5);
                    D(c,'M-14 -7Q-7 -26 -4 -52Q0 -64 5 -51L15 -7L0 8Z','#ce6034','#803e2d',1.3);
                    D(c,'M-3 -5L-1 -51L7 -15Z','#f6994e');
                    for(let j=0;j<5;j++)E(c,-3+r()*6,-11-j*7,1.9,1.4,'#ffe889');
                }
                c.restore();
            }
            for(let j=0;j<19;j++)weed(c,r,r()*1690,937+r()*60,38+101*r());
            scumble(c,2,1.19);
        }).draw(g);
    }
    function flecks(g,t,n=170){
        const r=rnd('salt');
        for(let i=0;i<n;i++){
            const x=r()*1620-10,y=r()*914;
            const a=max(0,cos(i*13+t*(2+r()*3)+x*.001)),width=4+r()*17;
            if(a<.14)continue;
            const angle=.07*sin(t+i);
            dab(g,x+14*sin(.91*t+i),y+5*cos(1.7*t+i),a*width,a*2.15,'#ffffdae0',angle);
            if(i%8===0&&a>.75){
                const k=4*(a-.75);
                put(g,x+14*sin(.91*t+i),y+5*cos(1.7*t+i),k,.2);
                glow(g,0,0,41,'#ffe9a25c');
                D(g,'M0 -21Q1 -2 14 0Q1 2 0 21Q-1 1 -14 0Q-1 -2 0 -21','#fffee1');
                g.restore();
            }
        }
    }
    function shore(g,t,u){
        const z=1+.09*u;
        put(g,-105*u,-68*u,z);
        Coast.sea(g,t,274-86*u,82*u);
        B(g,0,465,1600,480,R(g,0,465,0,918,'#3ad3b800','#218cb6','#126b88','#134d69'));
        for(let i=0;i<3;i++)foam(g,t+i,340+i*117+94*u,.5+.18*i);
        put(g,0,274,1,0,.45);flecks(g,t,410);g.restore();
        const cx=1547-1786*u;
        alpha(g,.78,()=>{
            g.globalCompositeOperation='screen';
            put(g,cx,527,1,.41,2.2);glow(g,0,0,257,'#ffe979');
            E(g,0,0,40,245,'#fff9b755');g.restore();
        });
        const r=rnd(836);
        for(let i=0;i<410;i++){
            const y=300+r()*547,x=cx-(y-527)*.41+(r()-.5)*(y-60)*.61;
            dab(g,x,y,r()*32,1+r()*4,'#fffbc7bc',.03);
        }
        rim(g,true);
        daisy(g,1054-u*157,628+31*u+7*cos(t*5),.69+.38*u,t*1.1);
        g.restore();
        B(g,0,0,1600,900,`rgba(255,244,198,${.96*(1-s(0,.27,u))})`);
    }


    const blink=(t,at)=>s(.020,t<at?.086:.133,abs(t-at));
    function postwoman(g,x,y,k,t,turn,tilt,look,side,breath,op,smile=0,brow=0){
        const o=Movement.pose(155+t*24,t,'hill');
        Object.assign(o.p,{turn,tilt,look,side,smile,breath,brow,open:op,wind:.59+.12*sin(2*t),
            sweep:.47*sin(4*t)+.21*cos(6*t),awe:.68,effort:0});
        Stride.portrait(g,x,y,k,o);
    }
    function look(g,t,u){
        Coast.sea(g,t,648+182*u,192-111*u);
        // Eyes catch the beam before the neck follows. Let the chin
        // travel just past its mark, then come to rest above the pool.
        const slip=s(.23,.71,u),drop=s(.32,.865,u),settle=s(.84,1,u);
        const glance=s(.122,.244,u),focus=s(.37,.74,u);
        PortraitCel(g,c=>postwoman(c,706+61*slip+22*drop-4*settle,354-9*s(.12,.32,u)+84*drop-6*settle,4.87+.28*u,6.51+t,
            .07+.476*slip-.018*settle,-.205-.016*s(.12,.30,u)+.376*drop-.021*settle,1-2.17*glance+.26*focus,
            .62-.47*glance+.2*focus,.28+.21*s(.37,.75,u)-.1*settle,blink(t,.36),0,
            1.8*s(.20,.42,u)-2.5*s(.54,.91,u)));
        const x=2070-3180*u;
        put(g,x,421,1,.43,3.8);glow(g,0,0,400,'#fff7978e');g.restore();
        Cape.pollen(g,t,409,34);
    }
    function reply(g,t,u){
        Coast.sea(g,t,806-104*u,-108+35*u);
        const shock=s(.09,.54,u);
        PortraitCel(g,c=>postwoman(c,803-44*shock,431-51*shock+7*sin(4*t),5.31+.3*u,13+t,
            .66-.31*s(.18,.64,u),.109-.146*s(.12,.50,u),-.78+.67*s(.04,.23,u),.2+.65*s(0,.24,u)-.16*s(.62,.85,u),
            .12+.65*s(.14,.59,u)-.39*s(.58,.93,u),blink(t,.83),.2*s(.8,1,u),
            2.45*s(.08,.31,u)-2.64*s(.62,.97,u)));
        Cape.pollen(g,t,480,24);
    }
    // A band of sun on the bottom and darker kelp beneath the lip.
    function floor(g){
        plate('tide-floor',-12,-10,1624,930,1.08,c=>{
            const r=rnd('depth');
            B(c,-12,-12,1624,942,R(c,280,10,1095,948,'#126575','#24a9aa','#1ab6ba','#046986','#053d57'));
            for(let i=0;i<8600;i++){
                const x=r()*1618,y=r()*910;
                const f=fbm(x*.006,y*.012);
                dab(c,x,y,4+35*r(),1+5*r(),f>.18?'#fffac228':f<-.21?'#0c294d31':'#66eef322',.06+f*.42);
                if(i%11===1){
                    const w=2+r()**3*37,h=w*.58;
                    E(c,x-4,y+3,w+4,h+1,'#083c5a5a');
                    E(c,x,y,w,h,r()>.36?'#608a82':'#246476');
                    dab(c,x+w*.17,y-h*.61,w*.5,h*.25,'#d0ddb98c',.06);
                }
            }
            for(let i=0;i<150;i++){
                const x=789+(669+297*r())*cos(i*2.7),y=440+(397+293*r())*sin(i*2.7);
                weed(c,r,x,y,17+r()*92);
            }
            scumble(c,2,1.1);
        }).draw(g);
    }
    function ring(g,t,x,y,size,aspect=.47){
        if(t<0||t>=1.8)return;
        const r=size*Math.sqrt(t+.007);
        put(g,x,y,1,0,aspect);
        alpha(g,1-s(.29,1.74,t),()=>{
            for(let j=0;j<3;j++){
                const R=r-j*(4+.024*r);
                if(R<=2)continue;
                for(let l=0;l<9;l++){
                    const a=l*tau/9+.18*sin(j*13+l+2*t);
                    g.beginPath();g.arc(0,0,R,a,a+.18+.4*abs(sin(l+4*j)));
                    g.lineWidth=j?1.64:3;
                    g.strokeStyle=j===1?'#053c5570':'#edfff7d1';g.stroke();
                }
            }
        });
        g.restore();
    }
    // A fresh cel for the reflection. The short choppy waves refract each
    // scanline. A second family of waves reaches the two faces from the toe.
    function refract(c,w,h,t,strength){
        const src=c.getImageData(0,0,w,h),dst=c.createImageData(w,h);
        const a=new Uint32Array(src.data.buffer),b=new Uint32Array(dst.data.buffer);
        const scale=w/1600, disp=new Float32Array(1800);
        // Slopes of the crests that the moving shoe sent out. Evaluate
        // once per radius, then sample along the surface normal.
        for(let i=0;i<6;i++){
            const age=t-i*.125;
            if(age<0)continue;
            const r=931*Math.sqrt(age+.007),amp=(1-s(.86,1.8,age))*(1-i*.116);
            for(let j=max(1,Math.floor(r-130));j<=r+81;j++){
                const v=(j-r)/23;
                disp[j]+=amp*strength*40*v*Math.exp(-.59*v*v)/j;
            }
        }
        for(let y=0,d=0;y<h;y++){
            const dy=y/scale-852,dy2=dy*dy/(.74*.74);
            for(let x=0;x<w;x++,d++){
                const dx=x/scale-689;
                const m=scale*disp[Math.floor(Math.sqrt(dx*dx+dy2))];
                const sx=clamp(Math.round(x+m*dx),0,w-1);
                const sy=clamp(Math.round(y+m*dy),0,h-1);
                b[d]=a[sy*w+sx];
            }
        }
        c.putImageData(dst,0,0);
    }
    let mirror;
    function water(g,t,action,wave=0,strength=1){
        const {width:w,height:h}=g.canvas;
        if(!mirror||mirror.width!==w||mirror.height!==h){
            mirror=document.createElement('canvas');
            mirror.width=w;mirror.height=h;
        }
        const c=mirror.getContext('2d',{willReadFrequently:true});c.save();c.setTransform(w/1600,0,0,h/900,0,0);
        c.lineJoin=c.lineCap='round';
        LevantSky(c,t,-202+21*t,1132);
        action(c);c.restore();
        if(wave)refract(c,w,h,wave,strength);
        floor(g);
        const pixel=w/1600;
        g.save();g.resetTransform();g.globalAlpha=.96-.09*s(.44,1.17,wave);
        for(let i=0;i<h;i+=2){
            const y=i/pixel,a=y*.079+t*3.42;
            const wake=.86*sin(2*t);
            const dx=(1.44*sin(y*.042+3.1*t)+.64*sin(a+.9*sin(y*.152-t))
                +1.11*noise(.51*y,t*4)+wake*(sin(y*.19-16*wave)+.57*cos(y*.074+12*wave)))*pixel;
            const dy=(1.16*sin(y*.082+4*t)+wake*.34*cos(17*wave+y*.11))*pixel;
            const src=clamp(Math.round(i+dy),0,h-2);
            g.drawImage(mirror,0,src,w,2,Math.round(dx),i,w,2);
        }
        g.restore();
        B(g,0,0,1600,900,R(g,0,0,0,900,'#137e8666','#4bd9b709','#0b70971c','#0a415654'));
        const r=rnd('ripples');
        for(let i=0;i<322;i++){
            const x=r()*1675-44,y=r()*900;
            const edge=abs(y-415)/454;
            const sway=sin(2.6*t+.03*y+i*17);
            if(edge<.6&&i%6!==0)continue;
            dab(g,x+21*sway,y+4*cos(2*t+i),4+edge*r()*74,.66+r()*2.9,sway>.1?'#d2fff98c':'#074f804a',.046*sway);
        }
        flecks(g,t,103);
    }
    function pool(g,t,u){
        // The beam leaves its track in the pool and Vera leans over the lip.
        const emerge=s(.36,.97,u);
        water(g,t,c=>{
            put(c,675+673*u,104+26*u,1.09,-.063,-1.09);
            alpha(c,1-s(.31,.76,u),()=>Coast.island(c,t,0,0,1.02));c.restore();
            reflection(c,t-77/24,emerge,blink(t,2.46));
        });
        const cx=-592+u*2580;
        put(g,cx,383,1,.53,3.2);
        glow(g,0,0,310,'#ffec8b9b');glow(g,0,0,132,'#ffefb687');g.restore();
        ring(g,t-.74,1081,460,188,.62);
        ring(g,t-1.11,1081,460,167,.62);
        rim(g,false);
        daisy(g,1047-207*u,566+78*u+5*sin(6*t),1.25,t*.82);
    }
    // Continue the same pose across the arrival of Mara's reflection.
    // Time zero is the first drawing of the two-shot.
    function reflection(g,t,emerge=1,open=1){
        const turn=s(.88,2.30,t)-.45*s(3.85,4.86,t),look=s(.59,1.01,t)-.63*s(3.73,4.23,t);
        const incline=s(1.05,2.42,t)-.62*s(4.01,4.91,t);
        const brow=2.1*s(.76,1.3,t)-1.9*s(1.46,2.24,t)-1.4*s(3.87,4.54,t);
        postwoman(g,373+102*emerge+37*turn,1170-796*emerge+9*sin(t*2.52)+4*incline,
            2.52+.77*emerge,t+11,.54+.15*emerge-.419*turn,
            .141-.17*incline,-.78+.76*look,.1+look-.14*s(1.54,2.13,t),
            .33+.38*s(1.1,2.3,t)-.60*s(3.79,4.64,t),open*blink(t,1.44)*blink(t,4.28),0,brow);
    }
    function greeting(t){
        const drift=s(3.47,4.81,t),follow=s(3.53,4.66,t);
        return [.82*s(1.95,3.14,t)-.27*s(4.21,5.48,t),
            -.64-.25*s(1.46,1.8,t)+1.4*follow,
            -.15+.13*s(.24,1.61,t)+.098*drift,
            blink(t,2.42)*blink(t,5.03),
            s(1.63,2.17,t)-s(2.24,2.91,t)-.31*drift,
            .22-.55*s(.24,1.61,t)+.68*drift,.32*s(2.3,3,t)*(1-s(3.43,4.84,t))];
    }
    function faces(g,t,reveal,leave=0){
        reflection(g,t);
        alpha(g,reveal*(1-leave),()=>Keeper(g,1162-62*reveal,356+6*sin(t*2),1.58+.1*reveal,t,
            ...greeting(t)));
    }
    function pair(g,t,u){
        const show=s(.08,.49,u);
        water(g,t+77/24,c=>faces(c,t,show));
        put(g,828+406*show,395,1,.25,1.66);
        alpha(g,(1-show)*s(0,.134,u),()=>glow(g,0,0,394,'#ffeb8e7c'));
        g.restore();
        // The beam and the daisy continue through the shared exposure.
        const cx=-592+(77+24*t)*2580/77;
        put(g,cx,383,1,.53,3.2);
        glow(g,0,0,310,'#ffec8b9b');glow(g,0,0,132,'#ffefb687');g.restore();
        ring(g,t-.21,1090,442,338,.83);
        rim(g,false);
        daisy(g,840-99*u,644+52*u+5*sin(t*4),1.25,2.61+.62*t);
    }
    function keeper(g,t,u){
        water(g,t+156/24,c=>{
            const v=s(.03,.76,u);
            const clock=t+79/24;
            Keeper(c,916-118*v,371+6*cos(2*t),2.61+.28*u,clock,...greeting(clock));
            const f=s(.03,.78,u),open=1-s(.57,.96,u);
            Mail.letter(c,t,1705-394*f,180+583*f+37*sin(t*5)*open,.86+.22*open,
                -.4+.51*f+.16*sin(t*3)*open,open,.6);
        });
        ring(g,t-1.68,1316,790,139,.54);
        daisy(g,123-177*u,777+78*u+6*sin(3*t),2.27,t*.78);
    }
    // The top of the water is a fixed line in this close-up. Hinge the
    // heel around the ball after the first ripple, keeping the toe wet.
    function wade(f){
        const n=f-876,u=n/19,v=s(.07,.69,u),land=s(12,19,n);
        // This is a suspended shoe, independent of the cadence on the road.
        const leg={hip:[8.661359778808128,-313.09571140004323],
            mid:[120.60189310343601,-217.81550884464417],
            ankle:[51.67262804192565,-87.97808581846098,.4355329893247598],
            shoe:{flex:.02,load:0,bed:29},contact:null,far:false,phase:12};
        const [ax,ay,ang]=leg.ankle;
        const k=5.75,rot=-.19+.38*v-.21*land;
        const ankle=.15+.092*s(.03,.46,u)-.19*s(.48,.72,u)+.25*land;
        const knee=[ax+147*sin(ang+ankle),ay-147*cos(ang+ankle)];
        leg.hip=leg.hip.map((val,i)=>val+knee[i]-leg.mid[i]);
        leg.mid=knee;
        const load=s(12,18,n);
        Object.assign(leg.shoe,{load,bed:29-2.95*load,wet:s(11.9,14,n),
            flick:.93-3.6*s(3,10,n)+4.24*s(10,14,n)-1.48*s(14,18,n)});
        const toe=Movement.outsole(leg.shoe,53,-.4);
        const roll=k*(toe[0]*sin(rot)+toe[1]*cos(rot));
        const level=mix(31+367*v,599+18*land-roll,s(10,12,n));
        const offset=342+339*v-22*land;
        return {leg,k,level,offset,rot,v};
    }
    function dip(g,t,u,f){
        floor(g);flecks(g,t,164);
        const {leg,k,level,offset,rot,v}=wade(f);
        const [ax,ay,ang]=leg.ankle;
        const paint=()=>{
            put(g,offset,level,k,rot-ang);
            g.translate(-ax,-ay);Stride.leg(g,leg);g.restore();
        };
        E(g,756,592,278*v,36*v,'#0e455b87');
        g.save();g.beginPath();g.rect(0,599,1600,302);g.clip();
        g.translate(0,1198);g.scale(1,-1);g.globalAlpha=.31;paint();g.restore();
        g.save();g.beginPath();g.rect(0,0,1600,599);g.clip();paint();g.restore();
        if(f>=888)alpha(g,s(887,889,f),()=>{
            const spread=s(888,895,f);
            E(g,887-106*spread,597,121+166*spread,7+6*spread,'#8de6da75');
            L(g,`M${794-280*spread} 599Q${849-209*spread} 602 885 597L1032 598`,'#c5f8eeaf',3);
            L(g,`M${802-239*spread} 598q14 -6 33 -2m27 3l44 -3M975 596l35 -2`,'#e3ffefcf',2);
        });
        const age=(f-888)/24;
        ring(g,age,936,599,438,.28);ring(g,age-.063,931,599,298,.28);
        if(age>=0){
            const r=rnd('spray');
            for(let i=0;i<78;i++){
                const v=r()*.8+.17,d=(r()-.44)*1076*age;
                const x=934+d-106*age,y=598-828*age*v+1449*age*age+abs(d)*.15;
                if(y>611)continue;
                E(g,x,y,1.4+3.1*v,2+7*v,i%3?'#dcfff7db':'#85e8ef',d*.004);
            }
        }
        daisy(g,1324+84*u,519+25*sin(5*t),2.75,2*u);
    }
    function rings(g,t,u){
        const wave=t+.24;
        water(g,8.5+t,c=>faces(c,3.25+t,1,s(.73,1.19,wave)),wave);
        for(let i=0;i<6;i++)ring(g,wave-i*.125,689,852,931,.74);
        rim(g,false);
        daisy(g,741+229*s(.18,1,u),710-144*s(.21,.9,u)+14*sin(9*t),1.29,4.65+3*t);
    }
    return {shore,look,pool,pair,keeper,reply,dip,rings,wade,water,ring,daisy,greeting,rim,foam,flecks};
})();
