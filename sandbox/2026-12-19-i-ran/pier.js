// The last nine spans. Keep a single list of footprints, bolt lines and
// light positions in world space, including during the two shoe inserts.
const Pier=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const dark='#0f1226',cream='#fff0bb',teal='#76f6e1',board=213,bay=board*11;
    const end=bay*9+board/2,beam=574;
    const ground=Movement.pierDistance;
    const center=i=>bay*i;
    const flash=n=>.5+.5*cos(tau*ground(n)/bay);
    function lens(n,screen,level,k,h,focal=1810){
        const cam=ground(n)-(screen-800)/k;
        const zoom=z=>k*focal/(focal+z*k);
        const point=(x,y,z=0)=>[800+(x-cam)*zoom(z),h+((level-h)/k+y)*zoom(z)];
        return {n,h,k,level,cam,screen,zoom,point};
    }
    function timber(g,v,j){
        const {point:P,n,zoom}=v;
        const a=board*(j-.5),b=a+board;
        const r=rnd('jetty cross grain'+j);
        const nd=zoom(-beam),fd=zoom(beam);
        const [u,y]=P(a,0,beam),[w]=P(b,0,beam),[x,z]=P(a,0,-beam),[q]=P(b,0,-beam);
        if(min(u,x)>1605||max(w,q)<-4)return;
        const k=v.k;
        // Pine fibres converge with both sides of their own plank.
        const path=`M${u-1} ${y}L${w} ${y}L${q} ${z+1}H${x-1}Z`;
        const night=['#3c3144','#593f4a','#524357','#57424d','#463844','#473749'][(j+18)%6];
        g.save();g.clip(D(g,path,R(g,u,y,x,z,'#211934',night,'#38425c','#261f36'),dark,1));
        const knot=.22+.51*r(),row=.18+.69*r(),count=k<.5?38:123;
        for(let i=0;i<count;i++){
            const start=r(),len=.12+.83*r(),end=min(start+len,1.04),b=r();
            const j0=knot-b;
            let d='';
            for(let j=0;j<=7;j++){
                const t=mix(start,end,j/7),dy=t-row;
                const f=b-.082*Math.sign(j0)*Math.exp(-61*j0*j0-79*dy*dy)+.006*sin(i+17*t);
                d+=(j?'L':'M')+[mix(u,x,t)+f*mix(w-u,q-x,t),mix(y,z,t)];
            }
            L(g,d,i%3?'#13132969':'#ec9d614b',k*(.4+r()**3*2.35));
        }
        const at=(f,t)=>[mix(u,x,t)+f*mix(w-u,q-x,t),mix(y,z,t)];
        const [kx,ky]=at(knot,row);
        if(j%3!==1){
            const w=4.2+5.9*r(),h=(.034+.058*r())*(z-y);
            put(g,kx,ky,w*k,.065*sin(85*j),h);
            for(let i=0;i<5;i++){
                const w=1-i*.17;
                D(g,`M0 ${-w}C${w*1.1} ${-.38*w} ${.91*w} ${.63*w} .2 ${w}
                    Q${-.91*w} ${.48*w} ${-.65*w} 0Q${-.53*w} ${-.61*w} 0 ${-w}`,
                    i%2?'#9c624a90':'#221b338f');
            }
            g.restore();
        }
        const w0=1.18+2.5*r();
        L(g,`M${w} ${y}L${q} ${z}`,dark,w0*k);
        L(g,`M${u+2*fd} ${y}L${x+2*nd} ${z}`,'#f0976275',k*1.73);
        for(const t of [.09,.17,.81,.92]){
            const m=mix(fd,nd,t);
            for(const f of [.147,.82]){
                const [sx,sy]=at(f,t);
                E(g,sx,sy+m,5*m,2.4*m,dark);
                E(g,sx,sy,4.2*m,1.98*m,'#a2795f');
                E(g,sx+.48*m,sy-.2*m,3.8*m,1.36*m,'#394052');
                L(g,`M${sx-3*m} ${sy}l${2*m} ${-m}`,'#ffd7a3',.78*m);
            }
        }
        const d=abs(j/11-Math.round(j/11))*2,fire=(1-d)**2;
        if(fire>.01)alpha(g,.91*fire,()=>B(g,min(u,x),y,abs(u-x)+max(w-u,q-x),z-y,
            R(g,0,y,0,z,'#ffa632b9','#d7763972','#b05c423d','#ffac477e','#e9813faf')));
        const drops=v.k<.45?42:168;
        for(let i=0;i<drops;i++){
            const f=r(),t=r(),[px,py]=at(f,t);
            const edge=abs(.5-t)*2,light=i%5?fire+.24*edge>.31?'#ffa72c87':'#65d8e85e':'#ffedd690';
            dab(g,px,py,k*(1+29*r()**4),k*(.23+1.23*r()),i%4?light:'#0a123067',.026*sin(53*f));
        }
        g.restore();
        if(z<917){
            const [bx,by]=P(a,54,-beam),[ex]=P(b,54,-beam);
            D(g,`M${x-1} ${z-1}H${q}L${ex} ${by}H${bx-1}Z`,R(g,0,z,0,by,'#835241','#453141','#18192a'),dark,1.4);
            L(g,`M${x} ${z}H${q}`,'#f7b157',1.8*nd);
            L(g,`M${bx+6*nd} ${by-26*nd}h${94*nd}l${13*nd} ${-6*nd}`,'#181e32',2*nd);
        }
    }
    function structure(g,v){
        const {point:P,zoom}=v;
        for(const dir of [1,-1]){
            const z=dir*(beam-83),k=zoom(z);
            const [endX,y]=P(end,51,z);
            if(endX<0)continue;
            for(let j=0;j<=9;j++){
                const [x]=P(center(j),0,z);
                if(x<-bay*k||x>1614+bay*k)continue;
                put(g,x,y,k);
                if(j!==9){
                    g.save();g.scale(bay/2013,1);
                    D(g,'M-24 483L928 71H1106L-16 562ZM2011 581L842 85H1039L2058 499Z',
                        dir>0?'#142239':'#221d30',dark,12);
                    L(g,'M55 469L930 84M1067 120L1953 486','#845548',12);
                    L(g,'M51 480L918 104M1054 130L1908 490','#312436',14);
                    g.restore();
                }
                D(g,'M-82 14H79L72 1241H-73Z',R(g,-84,0,79,0,dark,'#493044','#221d34',dark),dark,6);
                for(let l=0;l<11;l++){
                    const a=-66+l*12;
                    L(g,`M${a} 63q${17*sin(l)} 244 2 810`,l%3?'#0c102698':'#af654569',5);
                }
                for(let b of [107,396,646]){
                    D(g,`M-87 ${b}H89v38H-87Z`,'#222133',dark,7);
                    for(let i=-1;i<=1;i++)E(g,i*51,b+17,9,10,'#905944');
                }
                g.restore();
            }
            B(g,-10,y,endX+10,89*k,R(g,0,y,0,y+89*k,'#181629','#513346','#221e38'));
            L(g,`M-10 ${y+81*k}H${endX}`,'#9b6152',5*k);
        }
    }
    function rail(g,v,dir){
        const {point:P,zoom,n}=v,z=dir*(beam-46),k=zoom(z);
        for(let j=0;j<9;j++){
            const [x,y]=P(center(j),-237,z);
            if(x>1627||x+k*bay< -26||y>941)continue;
            put(g,x,y,k);
            const path=`M0 0Q${bay*.51} 161 ${bay} 0`;
            L(g,path,dark,18);L(g,path,'#73403a',12);L(g,path,'#ed995a',5.1);
            const count=k<.42?81:159;
            const r=rnd('hand laid'+j);
            for(let i=0;i<count;i++){
                const t=i/count,px=t*bay+.02*bay*t*(1-t),py=322*t*(1-t);
                const incline=Math.atan((322-644*t)/bay);
                put(g,px,py,1,incline);
                const y=r()-7.5;
                D(g,`M-6 ${y+1}Q2 ${y-3} 7 6Q6 10 1 7Q3 4 -6 ${y+1}Z`,i%4?'#b36741':'#d18b53','#2c2230',1.23);
                L(g,`M-6 ${y+1}Q0 ${y-2} 5 2`,i%7?'#ffc579':'#ffeba1',1.64);
                L(g,'M-4 -5Q2 -4 5 5M1 8Q3 4 -6 -2','#552d30',1.15);
                if(i%7===1)L(g,`M-2 0q${-6-r()*7} -13 -14 -9`,'#f7b76c',.84);
                g.restore();
            }
            g.restore();
        }
        for(let j=0;j<=9;j++){
            const [x,y]=P(center(j),0,z);
            if(x< -283*k||x>1600+283*k)continue;
            Jetty.lantern(g,n+246,j,dir,{x,y,k});
        }
    }
    // A copy broken up by the puddle surface, clipped to wet wood.
    function mirror(g,v,o){
        const {screen:x,level:y,k,n}=v;
        if(k<.53||y>902)return;
        g.save();g.beginPath();g.rect(0,y,min(1600,v.point(end,0,-beam)[0]),min(901,v.point(end,0,-beam)[1])-y);g.clip();
        Shoal.ripple(g,n/24,c=>{put(c,x,y,k,0,-k*.84);Stride.body(c,0,0,1,o);c.restore()},.29,12,y);
        g.restore();
    }
    function spray(g,v){
        const {k,n,point:P}=v;
        for(const foot of Movement.pier){
            const age=n-foot.f;
            if(foot.f<0||age<0||age>14)continue;
            const r=rnd('splinters'+foot.f),shining=foot.x>end;
            const [x,y]=P(foot.x,0);
            if(x< -167*k||x>1801)continue;
            put(g,x,y,k);
            alpha(g,1-s(1,11,age),()=>{
                E(g,8,2,45+age*7,4+.38*age,shining?'#ffeb9587':'#6dcaff70');
                L(g,`M${-43-7*age} 2q34 -6 52 -4M60 4q34 -3 ${4*age+27} -1`,'#fff9d6c9',1.33);
            });
            // The afterglow stays on the struck plank as the foot
            // leaves it. Keep the last two marks legible in the wide.
            if(shining)alpha(g,1-s(2,14,age),()=>{
                put(g,23,2,1,0,.26);
                glow(g,0,0,149+4*age,'#ffec8799');
                g.restore();
                const w=17+4.8*age;
                L(g,`M${13-w} 4q${w} 9 ${2*w+23} 0M${27-w} -3l${2*w} -2`,cream,3.8);
            });
            for(let j=0;j<48;j++){
                const lifetime=age-2.22*r(),speed=2+19*r()**2;
                const vx=-16+22*r(),w=.4+2.1*r()**4;
                const px=vx*lifetime+r()*64-28,py=-speed*lifetime+1.68*lifetime*lifetime;
                if(lifetime<0||py>0)continue;
                if(shining&&j%6===0)Harbour.gold(g,px,py,4*w);
                E(g,px,py,w*1.64,w,j%3?shining?'#ffde70':'#7adddca3':cream,Math.atan2(3.36*lifetime-speed,vx));
                E(g,px-.45*w,py-.61*w,w*.68,w*.35,'#ffffe1');
            }
            g.restore();
        }
    }
    function runner(n){
        const t=(n+19)/24,o=Movement.pose(n,t,'pier');
        const lift=s(62,115,n)-s(142,198,n),see=s(201,227,n)-s(234,267,n);
        const smile=s(111,145,n)-s(148,185,n),go=s(290,344,n);
        Object.assign(o.p,{turn:.031+.013*sin(.19*n),side:.82+.1*sin(t*4.8),
            look:.27+.65*lift+.52*see-.61*s(247,271,n)+.97*s(274,312,n),
            tilt:o.p.tilt-.24*lift-.17*see+.115*s(242,269,n)-.236*s(276,324,n),
            open:Harbour.blink(t,2.06)*Harbour.blink(t,6.12)*Harbour.blink(t,11.06),
            effort:.78-.46*smile-.39*go,breath:.29+.087*sin(t*5.7)-.27*smile,
            smile:.69*smile+.63*go,awe:.31*lift+.56*go,brow:-1.84+2.26*lift+2.68*go,
            wind:.86+.24*o.power+.12*sin(2.4*t),seaLight:.63+.32*flash(n)});
        return o;
    }
    function figure(g,v,o){
        const {screen:x,level:y,k,n}=v;
        const z=ground(n),pass=(min(9,Math.round(z/bay))*bay-z);
        const warm=1-s(136,1021,abs(pass));
        PortraitCel(g,c=>Stride.body(c,x,y,k,o),
            {lamp:x+k*pass,warm,water:n<291?.41:1});
    }
    function crossing(g,v,o,near){
        if(v.k<.53)structure(g,v);
        rail(g,v,1);
        for(let i=-12;i<100;i++)timber(g,v,i);
        mirror(g,v,o);
        figure(g,v,o);
        spray(g,v);
        if(near)rail(g,v,-1);
    }

    function push(g,t,u,f){
        const n=f-3194,o=runner(n),a=s(-17,11,n);
        const x=732+192*s(-6,10,n)+33*sin(.14*n),k=3.36-.93*a;
        const v=lens(n,x,644+54*a,k,252+91*a,3831);
        Dusk.horizon(g,11+t,v.h,6*t,342,1,.97);
        Shoal.glitter(g,t,369-328*u,404,446,315,'#fab05d',674,6);
        crossing(g,v,o,false);
        Dusk.flecks(g,t+9,27);
    }
    function chase(g,t,u,f){
        const n=f-3194,clock=(n+19)/24,o=runner(n);
        const h=338+33*s(.18,.92,u),k=1.04-.18*s(.28,.99,u);
        const x=462+434*u+46*sin(6.7*u)+.66*o.x;
        const v=lens(n,x,748-11*u,k,h,1390);
        Dusk.horizon(g,clock+14,h,146*u,763,1,.89);
        Evening.beacon(g,clock+3.1,1421-463*u,198+16*cos(t*2),.408,1,.39*s(.43,.69,u));
        Shoal.glitter(g,t,1421-463*u,h+142,172,212,'#ffc450',360,19);
        for(let i=0;i<6;i++)Shoal.pass(g,t,i*.51-.41,1.44+.29*cos(i),[-162,621,482,211-98*sin(i),1057,171+101*sin(i),1779,603],.26+.101*sin(i),6*i);
        crossing(g,v,o,true);
        const letterX=1126+201*sin(3.71*u)+163*u;
        const letterY=311+74*sin(t*3.1)-196*s(.68,1,u);
        Reply.letter(g,clock+19,letterX,letterY,.78-.21*u,.14*sin(5*t)-.18,1,1);
        Dusk.flecks(g,t+18,61);
    }
    function wind(g,t,u,f){
        const n=f-3194,o=runner(n),x=673-112*u+32*sin(t*3.2);
        const k=3.53+.71*sin(PI*u);
        const y=441+.81*(o.head[1]+529)+11*sin(t*4.77);
        Dusk.sky(g,18.3+t,1014,51,279,1,.96);
        // Sail beneath the long flipper, then catch the light beyond.
        Whale.draw(g,13.2+t,1547+766*t,-446+144*cos(t*1.72),2.71,-.086);
        Current.bank(g,1515-103*t,905,.79);
        const phase=ground(n)/bay,run=phase-Math.floor(phase+.5);
        const lampX=x-run*bay*1.55;
        if(lampX> -402&&lampX<2020){
            Jetty.lantern(g,n+260,1,1,{x:lampX,y:1263,k:1.75});
            glow(g,lampX,479,448,'#ffa33d69');
        }
        PortraitCel(g,c=>Stride.portrait(c,x,y,k,o),{lamp:lampX,warm:1-s(320,1359,abs(lampX-x)),water:.36});
        Current.trails(g,t+12,1466,168,1.36,26);
        Dusk.flecks(g,t+11,59);
    }
    function scale(g,t,u,f){
        const n=f-3194,o=runner(n);
        const h=607+47*u,x=234+902*u+.42*o.x,k=.356-.022*u;
        const v=lens(n,x,785-22*u,k,h,1676);
        Dusk.horizon(g,21.6+t,h,-77+155*u,674,1,1);
        Current.bank(g,37-115*u,537,.63,-1);
        Current.bank(g,1592-117*u,598,.64);
        const wx=116+1332*u,wy=234+57*sin(5.3*u),clock=t+16.53;
        Current.trails(g,clock,wx-95,wy,.88,167);
        PortraitCel(g,c=>Whale.draw(c,clock,wx,wy,.983,.106-.21*s(.13,.74,u),1,-.38));
        for(let i=0;i<11;i++){
            const b=cos(i*8.6);
            Shoal.pass(g,t,.297*i-.37,1.7+.35*b,[-166,722,484,232+194*b,1022,545+118*b,1738,456-157*b],.198+.074*b,i*3);
        }
        Shoal.glitter(g,t,wx,h+154,418,171,'#7aeacf',403,281);
        crossing(g,v,o,true);
        Reply.letter(g,t+27,506+887*u+59*cos(3*t),481+61*sin(t*2.7),.42,-.16+.2*cos(t*3),1,1);
        Dusk.flecks(g,14.4+t,69);
    }
    // The broken edge glows from below. The fibres of each new plank
    // are pulled out of the aurora by the letter just ahead of Vera.
    function lightEnd(n){
        return max(end+9,ground(n)+161+706*s(296,325,n));
    }
    function path(g,v,n){
        const {point:P,k,level:y}=v;
        const head=lightEnd(n),[p]=P(end,0),[a]=P(head,0);
        if(p>1717||n<288)return;
        alpha(g,s(290,298,n),()=>{
            for(let j=0;j<31;j++){
                const x=end+j*board,d=s(x-204,x+65,head),z=18*(1-d);
                if(d===0)continue;
                const r=rnd('a letter writes'+j);
                const [sx,sy]=P(x,z,245),[tx,ty]=P(x+board*d,z,-245);
                const [ux]=P(x+board*d,z,245),[vx]=P(x,z,-245);
                const shape=`M${sx} ${sy}H${ux}L${tx} ${ty}H${vx}Z`;
                alpha(g,.72+.26*sin(j*.91+1.6*n/24),()=>{
                    D(g,shape,R(g,0,sy,0,ty,'#1fadc578','#7affe3cb','#f9f2b89e','#42a3c8a9'),'#fff5b4',k*3.6);
                });
                for(let l=0;l<38;l++){
                    const u=r(),w=r();
                    const dx=mix(mix(sx,vx,u),mix(ux,tx,u),w),dy=mix(sy,ty,u);
                    dab(g,dx,dy,(3+54*r()**4)*k,k*(.61+2*r()),l%2?cream:teal,.03*sin(j));
                }
                // Reflected curtains below the light. The rays come
                // apart as the footprint falls away behind the runner.
                alpha(g,s(295,312,n),()=>{
                    for(let i=0;i<34;i++){
                        const px=mix(vx,tx,r()),m=cos(n*.091+px*.016);
                        const strength=48+211*r()**2+32*m+42*sin(j);
                        const len=k*max(9,strength);
                        const c=R(g,px,ty,px,ty+len,i%3?'#5effd088':'#ffeba28d','#53bfff33','#9779fe00');
                        D(g,`M${px} ${ty}h${3+3*r()}l${-.32*len} ${len}h-4Z`,c);
                    }
                });
            }
            const mid=(p+a)/2,span=max(3,(a-p)*.51);
            put(g,mid,y,span/488,0,.26*k);
            glow(g,0,0,691,'#55e6f99c');g.restore();
            const r=rnd('golden warp');
            for(let j=0;j<17;j++){
                const h=(j-8)*k*2.7;
                const wave=sin(j*41+n*.2),length=k*(175+r()*351);
                L(g,`M${p-37*k} ${y+h}Q${mid} ${y+h*wave} ${a} ${y+h}
                    q${.53*length} ${k*wave*31} ${length} ${k*(-118+71*wave)}`,j%3?'#7bfff773':'#f9ffbcde',k*(1.17+1.23*wave**2));
            }
            // Stipple follows the grain left by the last few footsteps.
            for(let i=0;i<428;i++){
                const u=r(),b=sin(PI*((n*.012+3+r())%1));
                const x=mix(max(p,a-2247*k),a+183*k,u),dy=(r()-.53)*k*217*b;
                const sz=.12+(k>1?2.45:5.74)*r()**5;
                dab(g,x,y+dy,k*sz*1.76,k*sz,b>.64?'#fff5bbd9':'#98f8ea83',.12*dy/30);
                if(i%18===1)Harbour.gold(g,x,y+dy,(k>1?9.5:21)*k*b+.1);
            }
        });
    }
    function edge(g,t,u,f){
        const n=f-3194,o=runner(n),k=1.86+.44*s(.13,.86,u);
        const v=lens(n,716+78*sin(5.4*u),697-96*u,k,307-68*u,3560);
        Dusk.horizon(g,7.44+t,v.h,65*u,149,1,.98);
        Shoal.glitter(g,t,1167-344*u,469,461,334,'#51ffe4',642,73);
        rail(g,v,1);
        for(let j=72;j<100;j++)timber(g,v,j);
        path(g,v,n);
        mirror(g,v,o);
        figure(g,v,o);
        spray(g,v);
        Dusk.flecks(g,t+9,54);
    }
    function air(g,t,u,f){
        const n=f-3194,o=runner(n),rise=s(12,65,t*24),h=566+209*rise;
        const x=318+728*u+29*sin(5*u),k=.56-.102*s(.01,.94,u);
        const v=lens(n,x,717-172*rise,k,h,2076);
        Dusk.horizon(g,26.8+t,h,174+61*u,858,1,1);
        Evening.beacon(g,t+4,1539-214*u,298+77*u,.536+.128*u,1,s(14,64,t*24));
        Shoal.glitter(g,t,1539-214*u,h+97,264,218,'#ffb449',436,28);
        Current.bank(g,-57-93*u,h-107,.72,-1);
        Current.trails(g,t+1,1740,242,1.54,188);
        if(v.point(end,0)[0]>-240){
            structure(g,v);
            rail(g,v,1);
            for(let j=72;j<100;j++)timber(g,v,j);
            rail(g,v,-1);
        }
        put(g,x,v.level,1,-.217*s(20,59,t*24));
        g.translate(-x,-v.level);
        path(g,v,n);
        figure(g,v,o);
        spray(g,v);
        g.restore();
        const dx=641+659*u+29*sin(t*3.08),dy=431-216*u+39*sin(t*4.1);
        Reply.letter(g,t+32,dx,dy,.691-.175*u,-.24+.18*sin(5*t),1,1);
        Shoal.pass(g,t,.02,2.25,[-281,1068,492,846,1180,720,1982,226],.89,8,true);
        Dusk.flecks(g,t+25,88);
    }
    return {push,chase,wind,scale,edge,air,runner,ground,lens,end,bay,lightEnd};
})();
