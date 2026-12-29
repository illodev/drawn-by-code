// The return journey runs from right to left. Screen and road coordinates
// share the same travel, including when the tracking camera falls behind.
const Harbour=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const blink=(t,at)=>s(.015,t<at?.088:.135,abs(t-at));
    function gold(g,x,y,w,k=1){
        put(g,x,y,w,0,w*k);
        D(g,'M0 -1Q.03 -.04 .72 0Q.03 .02 0 1Q-.03 .02 -.72 0Q-.03 -.04 0 -1','#fffbd6');
        g.restore();glow(g,x,y,w*1.6,'#ffe6966b');
    }
    function lift(g,t,u){
        const stir=s(.09,.38,u),rise=s(.28,.92,u),launch=s(.52,1,u);
        const x=1051-73*stir-125*rise-1312*launch;
        const y=415+11*sin(5*t)-189*rise-297*launch;
        const k=2.84+.32*u+.74*launch;
        const tilt=-.146+.13*sin(3*t)+.43*rise;
        Tide.water(g,t+9.3,c=>{
            put(c,94,129,1.68,-.1,-1.68);Coast.island(c,t,30,44,.68);c.restore();
            alpha(c,.35*(1-rise),()=>{
                put(c,x,477+192*rise,1,0,-.52);
                Mail.letter(c,t,0,0,k,-tilt,.75*stir);c.restore();
            });
        });
        const r=rnd('whitecaps');
        for(let i=0;i<42;i++){
            const a=.5+.5*cos(i+t*3.21);
            gold(g,18+r()*1560+sin(t*3+i)*8,36+r()*860,.05+19*a**9);
        }
        Tide.ring(g,t-.22,1104,472,320,.63);
        Tide.ring(g,t-.58,817,481,423,.71);
        Tide.ring(g,t-.63,1195,466,326,.65);
        alpha(g,.45*(1-rise),()=>E(g,x-13,y+54+62*rise,234,143,'#024e78'));
        Tide.daisy(g,544-243*u-77*rise,624+24*sin(4*t)+41*rise,5.08+.68*u,.53+1.36*u);
        Mail.letter(g,t,x,y,k,tilt,stir,1.2);
        for(let i=0;i<73;i++){
            const side=i%2?1:-1,d=t-.48-.25*r(),speed=150+251*r();
            const px=988+side*(223+r()*119+d*speed)-184*d;
            const py=395+82*r()-d*(341+r()*417)+1112*d*d;
            const size=2+r()**3*9;
            if(d<=0||py>493)continue;
            E(g,px,py,size,size*1.39,'#a5e5efa4',d*side*6.4);
            E(g,px-size*.13,py-size*.54,.76*size,.44*size,'#fffedb',.59);
        }
        glow(g,x-54,y-27,317*rise+.1,'#ffec9d43');
    }
    // Keep a single gaze, camera path and exposure counter on both
    // sides of the snare. The frame widens as Vera pushes off.
    function launch(n){
        const t=(n+39)/24,glance=s(.12,.43,t),swing=s(.24,1.08,t);
        const push=s(.94,1.42,t),o=Movement.pose(n,t,'launch');
        const release=s(-8,7,n);
        const cues={turn:.68-.64*swing,tilt:.31-.46*s(.14,.83,t)+.135*push,
            open:blink(t,.37),awe:.68*(1-swing),effort:.71*swing,side:-.2+1.08*glance,
            look:-1.04+1.8*glance-.58*push,smile:.045+.14*s(.77,1.24,t),
            breath:.16+.35*glance-.29*s(.74,1.4,t),brow:1.75*glance-2.14*swing,
            wind:.66+.32*push,sweep:.48*sin(6*t)+.4*swing};
        for(const [key,value] of Object.entries(cues))o.p[key]=mix(value,o.p[key]??0,release);
        return o;
    }
    const {gull,boat:felucca}=Navigation;
    function runner(g,n,t,x,floor,k,pose){
        const o=pose??Movement.pose(n,t,'return');
        put(g,x,floor,-k,0,k);Stride.body(g,0,0,1,o);g.restore();
        for(const foot of Movement.home){
            if(foot.f<0)continue;
            const age=n-foot.f;if(age<0||age>10)continue;
            const r=rnd('dust'+foot.f);
            for(let j=0;j<9;j++){
                const v=age-r()*1.46;
                const px=x-k*(foot.x-o.ground-r()*v*10+38*r()-17);
                const py=floor-k*(v*(4+r()*10)-.57*v*v);
                const size=2+r()*6;
                if(v<0||py>floor)continue;
                alpha(g,1-s(1,10,v),()=>dab(g,px,py,k*size,k*2.2,j%3?'#fff5c8':'#a07650',j*.83));
            }
        }
    }
    function wall(g,local,progress,f){
        // Hold one lens at the seawall. Stay with the paper as it
        // clears Vera, then let her move before the camera follows.
        const n=f-1013,t=n/24,u=n/78,k=.828,o=n<7?launch(n):Movement.pose(n,t+1.625,'return');
        const distance=o.ground*k;
        const follow=max(0,n+5),ramp=min(1,follow/13);
        const cam=927+52.7*(follow-13*(ramp-ramp**3+.5*ramp**4));
        const x=cam-distance,y=780;
        const horizon=426;
        Coast.sea(g,t,horizon,132-(cam-927)*.09,false);
        Coast.island(g,t,409+.243*(cam-927),179+6*sin(1.2*t),.34);
        // Keep a clear channel and put the entire waterfront in front.
        const drift=cam-927;
        felucca(g,1012+.14*drift,horizon+44,.267,t,6);
        felucca(g,711+.175*drift,horizon+73,.409,t,1,1);
        felucca(g,342+.196*drift,horizon+126,.855,t,3);
        Coast.village(g,-1910+.19*cam,horizon+62,.87);
        for(let i=0;i<7;i++)gull(g,1820-480*t+i*217,128+181*sin(i*3.5)+41*cos(i+t),.25+i*.045,t*4.4+i,.21*sin(t+i));
        put(g,cam,0);
        plate('return-wall',-5100,578,5890,360,1.13,c=>{
            const r=rnd('sea wall');
            B(c,-5100,607,5890,330,R(c,0,640,0,912,'#df9f5d','#ffe4a0','#cd8952'));
            for(let j=0;j<11000;j++){
                const x=r()*5890-5100,y=640+r()*293;
                dab(c,x,y,1+r()**3*41,.36+r()*2,r()>.46?'#a252352d':'#fff4cd61',.03);
            }
            for(let x=-5176;x<701;x+=161){
                B(c,x,601,161,96,'#848689');B(c,x+3,602,155,90,'#aaa394');
                B(c,x,598,159,12,'#fff4c0');B(c,x,611,161,9,'#736875');
                for(let l=0;l<165;l++)dab(c,x+r()*157,616+r()*74,1+r()*11,.5+r()*4,l%2?'#66607565':'#f4db985e',-.12);
                for(let l=0;l<4;l++)Coast.crown(c,r,x+r()*161,695,14+r()*18,3+r()*16);
            }
            scumble(c,1.13,.77);
        }).draw(g);

        g.restore();
        runner(g,n,t,x,y,k,o);
        const fly=s(-46,-17,n);
        const px=mix(1820,595,fly)-160*s(-20,-2,n)+48*sin(t*3.6)*s(-9,6,n)-213*s(5,35,n);
        const py=300-137*sin(PI*fly)+58*sin(t*3.09)-21*u+48*s(22,39,n)*(1-s(39,52,n));
        Mail.letter(g,t,px,py,.92-.26*fly,-.18+.28*cos(t*4));
        for(let i=-3;i<4;i++){
            const a=-2792+1572*i+1.22*cam;
            L(g,`M${a-1573} -85q786 279 1573 0q786 279 1573 0`,'#292d3a',5);
            if(a>1670||a<-80)continue;
            B(g,a,-80,39,1035,R(g,a,0,a+39,0,'#2c2d39','#56434a','#a55730'));
            for(const h of [104,128,774,781])B(g,a-3,h,46,6,'#272e37');
        }
        put(g,cam*1.37-3074,0);
        plate('return-verge',-3910,735,7570,215,1.1,c=>{
            const r=rnd('poppies');
            for(let x=-3920;x<3670;x+=16){
                const y=912-76*noise(x*.003,4);
                Coast.crown(c,r,x,y,74,47+r()*34);
                for(let i=0;i<6;i++)E(c,x+35*r(),y-51-53*r(),4+7*r(),4+4*r(),i%3?'#e15128':'#f6ac37');
            }
            scumble(c,2,.75);
        }).draw(g);g.restore();
        Cape.pollen(g,t,-795,59);
    }

    // Seams and cast shadows are sampled at the same moving hem.
    function sheet(g,x,y,w,h,t,hue,phase){
        const edge=(u,v)=>{
            const a=t*4.74+u*5-2*v+phase;
            return [x+u*w-(.21+.103*sin(a))*h*v,y-37*u+v*h*(.81+.084*cos(a)+.023*sin(a*2.08))];
        };
        let path=`M${edge(0,0)}L${edge(1,0)}`;
        for(let i=1;i<=16;i++)path+=`L${edge(1,i/16)}`;
        for(let i=39;i>=0;i--)path+=`L${edge(i/40,1)}`;
        for(let i=15;i>=0;i--)path+=`L${edge(0,i/16)}`;
        g.save();g.clip(D(g,path,hue?'#89b9c9':'#fff4cf','#684957',1.8));
        for(let i=0;i<7;i++){
            const a=i/6,r=.08*sin(t*4.74+5*a+phase);
            D(g,`M${edge(a,0)}Q${edge(a-.04+r,.62)} ${edge(a+.04,1.22)}
                  Q${edge(a-.18+r,.82)} ${edge(a,0)}`,i%2?'#4c70a42a':'#5578a44b');
            D(g,`M${edge(a+.01,0)}Q${edge(a+.21,.52)} ${edge(a+.11,1.22)}
                 Q${edge(a+.08,.45)} ${edge(a+.01,0)}`,'#fffada85');
        }
        for(const v of [.87,.90,.96]){
            let seam=`M${edge(0,v)}`;
            for(let i=1;i<=40;i++)seam+=`L${edge(i/40,v)}`;
            L(g,seam,hue?'#fff5d9':v===.96?'#d8a477':'#d96548',v===.9?12:3);
        }
        g.restore();
        for(const u of [.026,.94]){
            put(g,...edge(u,0),1,.09);
            D(g,'M-8 -14L8 -14L6 40H-5Z','#e7a761','#674542',2);
            B(g,-6,3,13,6,'#7c5841');g.restore();
        }
    }
    function linen(g,t,u){
        LevantSky(g,t,-127*u,863);
        Coast.village(g,-450+115*u,729,1.14);
        const x=-403+627*u;
        L(g,`M${x-960} 202l4200 -307`,'#473643',6);
        for(let i=-1;i<=4;i++)sheet(g,x+526*i,130-38.4*i,470,574+(i%2)*110,t,i===1,4+i);
        const bx=1812-2176*u;
        alpha(g,.25,()=>E(g,bx+117,525-161*u,208,38,'#3f3c5a',.28));
        Mail.letter(g,t,bx,619-249*u-81*sin(t*5),.94+u*.44,.2-.36*sin(t*4));
        glow(g,198+281*u,120,515,'#fff5ae6a');
        sheet(g,2136-3210+3070*u,-86,854,1571,t+.6,false,7);
        Cape.pollen(g,t,-1325,37);
    }
    return {lift,wall,linen,gull,gold,blink,runner,felucca};
})();
