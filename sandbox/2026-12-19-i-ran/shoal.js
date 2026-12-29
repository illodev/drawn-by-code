// The return tide. Pectoral rays spread from the shoulder. The web
// between adjacent rays bows downstream and slackens at the tips.
const Shoal=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const edge='#182c47',pearl='#fffad4';
    function sail(g,dir,a,spread,honey,little,roll){
        const air=sin(a*.57+dir*.86);
        put(g,29,dir*9,1,(-.052+roll*.094)*dir,dir*(.91+.26*dir*roll));
        const fan=spread*(.91+.09*air-.09*dir*roll),count=little?8:15;
        const ray=(p,q)=>{
            const w=sin(p*PI),l=160-42*p+19*w+(dir<0?8:-9);
            const theta=.056+.127*(1-p)+fan*(1.015-.963*p+.10*air);
            const flex=q*(.206*fan+.06*sin(a-1.42*q+.84*p+dir));
            const x=-q*l*cos(theta-flex),y=q*l*sin(theta-flex)+q*(8+13*fan);
            return [x,y];
        };
        // One translucent membrane with a scalloped edge and a folded leading ray.
        let d='M0 0Q'+ray(0,.50)+' '+ray(0,1);
        for(let i=1;i<=count;i++)d+='Q'+ray((i-.47)/count,.944)+' '+ray(i/count,1);
        d+='Q'+ray(1,.50)+' 0 0Z';
        const paint=R(g,0,0,-122,117,honey?'#bb4b27f2':'#177993f3',
            honey?'#ff933bde':'#50dacfcd',honey?'#ffdb77ec':'#b0f3dbdd','#fffaccf5');
        g.save();g.clip(D(g,d,paint,edge,1.88));
        D(g,'M-8 -8Q-28 68 -163 91L-231 171L0 40Z',honey?'#c7523741':'#25346b3c');
        for(let i=0;i<=count;i++){
            const p=i/count,q=ray(p,1),c=ray(p,.54);
            const u=ray(p,.67),b=ray(p,.89);
            D(g,'M-2 0Q'+c+' '+q+'Q'+ray(p+.051,.55)+' -4 5',honey?'#8f392d9c':'#185880bb');
            L(g,'M-6 4Q'+c+' '+q,i===0?pearl:'#fffbdcb9',i===0?2.45:.86);
            L(g,'M'+u+'Q'+ray(p-.02,.76)+' '+ray(p-.023,.93),'#fff7ddad',.78);
            if(!little){
                E(g,b[0],b[1],1.38,1.93,'#fffed4',.51);
                dab(g,u[0],u[1],1.7,.74,'#fffdd575',-.99);
            }
        }
        if(!little){
            const r=rnd('pearl on the fin');
            for(let j=0;j<390;j++){
                const v=r(),p=r(),[x,y]=ray(p,v);
                dab(g,x,y,.5+r()*3,.18+r()*.65,j%3?'#fff9bd6b':'#83354836',-.15-v*fan);
            }
        }
        g.restore();L(g,'M-2 2Q'+ray(0,.50)+' '+ray(0,1),pearl,1.45);
        g.restore();
    }
    function tail(g,m,honey){
        const {tailX,tailY,hinge,wave,tip}=m;
        put(g,tailX,tailY,1,hinge);
        const fork=`M7 -10C-31 -14 -40 ${-47+wave} ${tip+3} ${-48+wave}
            Q${tip+19} ${-31+wave} -41 ${-.59+wave}Q${tip+5} ${55+wave} ${tip-16} ${82+wave}
            C-32 ${63+wave} -42 29 6 9Z`;
        g.save();g.clip(D(g,fork,R(g,-7,0,-78,0,honey?'#c84928':'#296583',honey?'#ff953c':'#62cdcd','#ffebb2'),edge,1.9));
        for(let j=-7;j<=9;j++){
            const end=wave+j*(j<0?7.2:9.2);
            L(g,`M-7 ${j*.92}Q-41 ${end*.38} ${tip-19} ${end}`,j%3?'#fffbd2c2':edge,.94);
        }
        g.restore();L(g,`M-6 -12Q-39 ${-25+wave} ${tip+5} ${-47+wave}`,pearl,1.47);
        g.restore();
    }
    // The head leads the turn. Flex reaches the narrow wrist of the
    // tail and then the long lower lobe. The hinge shares the tangent
    // of the back and belly so it cannot detach under a hard stroke.
    function strokePose(phase,power,curve,bank){
        const torque=power*sin(phase-.58);
        const mid=5*curve+6*torque;
        const flex=power*(19*sin(phase-1.11)+5*sin(2*phase-.37));
        const tailY=flex+24*curve;
        const hinge=-Math.atan2(tailY-mid,55)-.17*power*sin(phase-1.54);
        const tailX=-101+.0041*tailY*tailY;
        const wave=power*26*sin(phase-2.37)-11*curve;
        const tip=-83+power*7*cos(2*phase-.48)+.0035*wave*wave;
        const roll=clamp(bank+.13*torque,-1,1);
        return {mid,tailX,tailY,hinge,wave,tip,roll};
    }
    function fish(g,x,y,k,tilt,a,spread=1,honey=false,motion={}){
        const {power=.64,curve=0,bank=0,facing=1}=motion;
        const pose=strokePose(a,power,curve,bank);
        const {mid,tailX,tailY:b,hinge,roll}=pose;
        const little=k<.43;
        const line=honey?'#673343':edge,top=honey?'#b8402a':'#164772',midTone=honey?'#ffac34':'#42c6c0';
        put(g,x,y,k*facing,tilt*facing,k);
        // Keep the eye on a steady line through the propulsion stroke.
        g.translate(-4*power*cos(a),-2.5*power*sin(a));
        if(k>.28){
            put(g,9,1,1,0,.57);glow(g,0,0,209,honey?'#ffb53770':'#5affed4e');g.restore();
        }
        sail(g,-1,a,spread,honey,little,roll);
        tail(g,pose,honey);
        const end=(u,v)=>[tailX+u*cos(hinge)-v*sin(hinge),b+u*sin(hinge)+v*cos(hinge)];
        put(g,-44,mid,1,hinge*.48);
        D(g,'M31 -21Q-13 -62 -34 -48L-25 -45L-42 -41Q-20 -25 -21 -9Z',midTone,line,1.55);
        for(let j=0;j<7;j++)L(g,`M${13-5*j} -19l-14 ${-21+.74*j}`,'#fff6bb8c',1);
        D(g,'M13 16Q-41 66 -57 49Q-27 26 -25 4Z',midTone,line,1.24);
        L(g,'M-50 47L-4 21M-41 44L-5 18','#fff7cc',1.33);
        g.restore();
        const hull=`M${end(-7,-10)}C${end(31,-12)} -43 ${-36+mid} 9 -36C64 -38 96 -20 111 -4
            Q118 2 110 6Q102 27 52 34C-17 48 -46 ${24+mid} -68 ${14+.47*b}
            Q${end(15,9)} ${end(-7,10)}Q${end(0,1)} ${end(-7,-10)}Z`;
        g.save();g.clip(D(g,hull,R(g,0,-36,3,39,top,honey?'#f26628':'#288bb2',midTone,honey?'#ffe285':'#b8f3d9',pearl),line,2.1));
        D(g,`M${end(-12,-7)}Q-22 ${-62+mid} 52 -31L41 -21L17 -18L32 -24Q-24 ${-15+mid} -73 ${b*.53}Z`,top);
        D(g,`M-92 ${3+b}Q-30 6 -1 16Q29 28 74 11L110 14L74 43L-11 38Z`,'#fff5b885');
        D(g,`M${end(-7,3)}C${end(28,4)} -8 -9 63 0Q11 1 -21 4L-63 ${.4*b+5}Z`,'#fff7a4');
        if(!little){
            const pigment=rnd('mackerel');
            for(let j=0;j<533;j++){
                const px=pigment()*183-96,py=(pigment()-.5)*68;
                dab(g,px,py,.29+3.1*pigment()**3,.14+pigment()*.57,j%3?'#fffbab75':'#511d4431',-.18);
            }
            for(let j=-3;j<=3;j++)for(let i=-9;i<4;i++){
                const px=i*11+5*(j&1),q=max(0,-px/98),py=j*7*(1-.69*q*q)+b*q*q+sin(i*.28)*2;
                const z=.5+.4*cos(a*.81+.84*i+.71*j);
                L(g,`M${px} ${py-3}q-7 4 0 7`,j<0?'#14244453':'#91594755',.81);
                if(z>.48)dab(g,px-2,py-1,2.53,1.14,'#fffcd785',-.69);
            }
            for(let i=0;i<8;i++){
                const px=-52+12*i,py=-13+6*sin(4*i)+b*(min(px,0)/103)**2;
                E(g,px,py,2.92,1.75,honey?'#ad2c2f':'#244575',-.54);
                E(g,px-1,py+.9,2,1.14,pearl,-.49);
            }
        }
        D(g,'M55 -30Q24 1 43 23Q63 37 96 14L116 2L120 -26Z',
            R(g,61,-27,62,32,top,midTone,'#ffecac'));
        D(g,'M66 -24Q43 -6 52 12L45 8Q44 -9 66 -24M62 15Q52 21 51 9Q48 28 73 18Z',top);
        L(g,'M52 -22Q24 3 48 24M56 -31Q28 -12 32 12',line,1.4);
        L(g,'M53 -29Q23 -2 43 18M47 24Q65 31 84 21M80 -19L97 -12',pearl,1.81);
        E(g,78,-6,13,13.2,honey?'#ffcf59':'#98edd7');
        E(g,79,-6,11.8,11.9,line);E(g,80,-6,9.3,9.4,'#e59236');
        const pupil=.92*roll+.54*cos(a*.46),gill=.5+.5*sin(a+.45);
        L(g,`M48 4Q${43-4*gill} 15 57 21`,'#752f33b0',.85+1.23*gill);
        E(g,81+pupil,-7+roll,7.9,8.35,'#132038');E(g,84,-10,3.55,3.06,'#fffdee');E(g,77,-3,1.43,1.32,'#92dfef');
        E(g,100,-6,1.87,1.1,line,.23);
        D(g,`M114 2Q102 7 94 4Q105 ${6+3*gill} 114 2`,'#833430',line,1.28);
        L(g,'M95 3L92 6',line,1.31);
        L(g,'M-29 -31Q7 -39 37 -31M53 -30L67 -25M105 10L92 13',pearl,2.46);
        g.restore();
        sail(g,1,a+.61,spread,honey,little,roll);
        D(g,'M36 5Q15 7 7 21L21 18L28 23Q41 21 36 5Z',midTone,line,1.14);
        L(g,'M33 8Q20 9 10 19',pearl,1.57);
        if(k>.46)Harbour.gold(g,-13,-23,1+12*max(0,sin(a*.53))**7);
        g.restore();
    }


    // The sky in the water is a separate exposure. The crest and
    // trough of each wave sample opposite sides of its reflected light.
    let pool;
    function ripple(g,t,paint,opacity,amount,top=0,flip=false){
        const {width:w,height:h}=g.canvas;
        if(!pool||pool.width!==w||pool.height!==h){
            pool=document.createElement('canvas');pool.width=w;pool.height=h;
        }
        const c=pool.getContext('2d'),k=w/1600;
        c.resetTransform();c.clearRect(0,0,w,h);c.lineCap=c.lineJoin='round';
        c.save();c.scale(k,k);paint(c);c.restore();
        g.save();g.resetTransform();g.globalAlpha*=opacity;
        for(let i=Math.round(top*k);i<h;i+=2){
            const y=i/k,f=.78*sin(y*.048-2.9*t)+.47*sin(y*.121+t*3)+noise(y*.29,t*2);
            const dy=amount*k*(.24*cos(y*.068-2.7*t)+.17*noise(y*.32,t));
            const dx=amount*k*f*(.35+.81*s(150,900,y));
            g.drawImage(pool,0,clamp(Math.round(flip?h-i-2-dy:i+dy),0,h-2),w,2,Math.round(dx),i,w,2);
        }
        g.restore();
    }
    function glitter(g,t,ox,oy,w,h,light,n,seed){
        const r=rnd(seed);
        for(let i=0;i<n;i++){
            const u=r()*2-1,v=r()*2-1,x=ox+w*u+9*sin(i+t*2.7),y=oy+h*v+4*sin(3*t+i);
            const a=(1-u*u)*(1-v*v)*(.5+.5*cos(i+t*(2+3*r())));
            const dx=w*(.014+.14*r()**4),dy=.56+2.86*r(),tip=i%37===1;
            if(a<.03)continue;
            alpha(g,a,()=>{
                dab(g,x,y,dx,dy,i%3?light:pearl,.061*sin(t*3+i));
                if(tip)Harbour.gold(g,x,y,3+a*14);
            });
        }
    }
    function wash(g,t,h,depth=1){
        const r=rnd('a moving surface');
        for(let i=0;i<2030;i++){
            const y=h+(918-h)*r(),a=.56+(y-h)/(907-h),x=r()*1727-70;
            const f=sin(t*1.94+y*.109+3*noise(x*.008,y*.036)+1.4*cos(x*.02-t*1.4+y*.043));
            const w=(3+34*r()**4)*a,dy=r()**2*4+.64;
            const tone=f>.61?'#89fff670':f<-.4?'#020e3670':'#64c8ee39';
            dab(g,x+14*f,y+3*a*f,w,dy*depth,tone,.114*f);
            if(f>.93&&i%3===0)dab(g,x+9,y-1,w*.89,.82,'#e3fff4bd',.053);
        }
    }
    // Each route has a fixed drawing size. The nose follows the tangent,
    // the back bends into the turn, the tail follows with a separate beat.
    // In water a full stroke advances the fish twice, once on either side.
    function route(age,duration,points,seed,wet=false){
        const [x0,y0,x1,y1,x2,y2,x3,y3]=points;
        const pace=wet?14.1+2.2*sin(seed):8.3+1.9*sin(seed);
        const a=age*pace+seed,stroke=2*(a-1.42);
        const gain=wet?.31:0;
        const v=clamp((age+gain*(sin(stroke)-sin(2*(seed-1.42)))/(2*pace))/duration),w=1-v;
        const at=(a,b,c,d)=>a*w*w*w+3*b*w*w*v+3*c*w*v*v+d*v*v*v;
        const diff=(a,b,c,d)=>(b-a)*w*w+2*(c-b)*w*v+(d-c)*v*v;
        const x=at(x0,x1,x2,x3),y=at(y0,y1,y2,y3),facing=x3>x0?1:-1;
        const dx=diff(x0,x1,x2,x3)*facing,dy=diff(y0,y1,y2,y3);
        const ddx=2*((x2-2*x1+x0)*w+(x3-2*x2+x1)*v)*facing;
        const ddy=2*((y2-2*y1+y0)*w+(y3-2*y2+y1)*v);
        const bend=(dx*ddy-dy*ddx)/(dx*dx+dy*dy);
        const curve=clamp(.37*bend,-1,1);
        const power=wet?.82+.17*cos(stroke):.33+.31*(1-s(.08,.38,v))+.22*s(.72,1,v);
        const tilt=Math.atan2(dy,dx)+.053*curve-.035*power*cos(a-.45);
        const bank=clamp(.64*curve+.46*sin(seed+5.9*v),-1,1);
        const spread=wet?.21+.14*sin(.48*a)+.14*abs(bank):
            .46+.46*sin(PI*v)+.08*cos(4.2*v+seed);
        return {x,y,a,v,tilt,spread,power,curve,bank,facing};
    }
    function pass(g,t,start,duration,points,k,id,honey=false,wet=false){
        if(t<start||t>start+duration)return;
        const m=route(t-start,duration,points,id,wet);
        if(m.x< -230*k||m.x>1600+230*k||m.y< -230*k||m.y>900+230*k)return;
        fish(g,m.x,m.y,k,m.tilt,m.a,m.spread,honey,m);
    }
    function below(g,t,u){
        const a=s(.19,.62,u),x=598-98*u,y=236-110*u;
        B(g,0,0,1600,900,R(g,0,0,1325,812,'#0e274f','#095078','#0d8488','#0c416c','#182451'));
        const r=rnd('silver tide');
        for(let i=0;i<48;i++){
            const start=r()*4.47-1.63,k=.18+.29*r(),d=1.6+.95*r();
            const bottom=938+187*r(),upper=92+622*r(),left=i%4===1;
            if(t<start||t>start+d)continue;
            const path=left?[1720,upper,1098,upper-238,635,bottom-186,-150,bottom]:
                [-161,bottom,516,bottom-628,973,upper+194,1768,upper-256];
            const m=route(t-start,d,path,i,true);
            alpha(g,.42,()=>{
                put(g,m.x,m.y,k*m.facing,m.tilt*m.facing,.61*k);
                const b=31*sin(m.a-1.5);
                D(g,`M-113 ${b*.51}Q-63 -16 21 -31Q91 -34 113 0Q71 48 -66 12L-149 ${42+b}L-137 ${b}L-174 ${-27+b}Z`,'#0a264e');
                L(g,'M-49 -14Q58 -44 92 -8','#67eccf',4);g.restore();
            });
        }
        ripple(g,t,c=>{
            Dusk.sky(c,6.9+t,916,12,510,1,.96);
            Evening.beacon(c,8.29+t,x,900-y,1.08,1,.62*(1-a));
        },.86-.48*a,8+14*a,0,true);
        glow(g,x+143,y+359,381-108*a,'#ffb64366');
        glitter(g,t,x+141,y+371,177,308,'#ffb837',329,478);
        for(let i=0;i<16;i++){
            const v=sin(i*7.28),k=.29+.21*(1+cos(i*8.6));
            const path=i%3?[-201,936+256*v,589,341+259*v,1115,916-196*v,1842,13+142*v]:
                [1801,239+182*v,956,107-62*v,1074,898-144*v,-221,676+223*v];
            alpha(g,.36+.23*k,()=>pass(g,t,-.96+.185*i,1.41+.34*(1+v),path,k,i*3,false,true));
        }
        // The golden fish gathers speed under the reflection, levels
        // out, then drives up towards the surface just before the cut.
        const path=[-292,1072,518,278,1148,990,1841,-16];
        const move=time=>route(time-.91,2.4,path,3,true);
        const m=move(t),q=s(.22,.86,u);
        put(g,m.x-30,m.y+34,1,m.tilt,.46);glow(g,0,0,494,'#ffe0508c');g.restore();
        alpha(g,.34+.61*q,()=>fish(g,m.x,m.y,1.39,m.tilt,m.a,m.spread,true,m));
        B(g,0,0,1600,900,R(g,0,0,0,900,'#08173753','#2aadd721','#9ff8ed1c','#0c224a69'));
        wash(g,t,0,1.1);
        for(let j=0;j<4;j++){
            const beat=1.69+.38*j,p=move(beat);
            Tide.ring(g,t-beat,p.x,p.y,143,.41);
        }
        const trail=move(t-.33);
        glitter(g,t,trail.x,trail.y,330,145,'#ffcf56',153,69);
        Dusk.flecks(g,t+3.1,74);
    }
    // Launch frame, surface contact, speed, time aloft, drawing scale.
    // Paired launches flank the gold fish, leaving sky around its crest.
    const launches=[
        [20,191,746,852,33,1.71],
        [-9,681,615,975,20,.43],[-4,312,677,859,22,.58],
        [2,584,704,1044,18,.48],[4,171,644,987,23,.39],
        [11,821,621,887,16,.33],[14,678,693,1062,18,.55],
        [17,934,658,826,19,.41],[29,546,631,867,17,.32],
        [40,247,641,972,18,.37],[46,68,677,923,25,.63],
        [51,425,680,1081,21,.51],[59,757,623,933,17,.41],
        [63,129,726,1148,23,.79],[69,435,663,1019,21,.49]
    ];
    function flight(t,id){
        const [n,start,sea,speed,frames,k]=launches[id];
        const age=t-n/24,land=frames/24,gravity=id===0?1758:1510+405*k;
        const vy=gravity*(age-land*.5);
        const x=start+speed*age,y=sea+.5*gravity*age*(age-land);
        const v=clamp(age/land),crest=sin(PI*v);
        const spread=s(0,.35,v)*(1-s(.64,1,v));
        const tilt=Math.atan2(vy,speed);
        // Stroke hard at both contacts, let the fin tips flutter during the glide.
        const drive=1-s(.04,.31,v)+s(.77,1,v);
        const a=id*2+5.1*age+1.84*Math.tanh(age*7)+1.62*Math.tanh((age-land)*8);
        const power=.24+.69*drive,bank=.72*sin(tau*v+.81*id)*crest;
        const curve=.43*crest;
        return {age,start,sea,k,x,y,spread,tilt,a,land,speed,gravity,power,curve,bank};
    }
    function spray(g,t,x,y,k,id){
        if(t<-.13||t>1.8)return;
        const r=rnd('salt'+id);
        put(g,x,y,k);
        Tide.ring(g,t+.07,3,7,271,.18);
        for(let i=0;i<159;i++){
            const age=t+.117-.26*r(),v=(r()-.38)*791,up=186+447*r()**2;
            const dx=v*age+36*r()-14,dy=-age*up+892*age*age;
            const w=.57+3.9*r()**3;
            if(age<0||dy>2)continue;
            const tilt=-Math.atan2(v,1784*age-up);
            E(g,dx,dy,w,w*(1.1+.006*abs(1784*age-up)),'#9bede6bd',tilt);
            E(g,dx-1,dy-w*.6,w*.77,w*.53,pearl,tilt);
            if(i%27===0)Harbour.gold(g,dx,dy,w*1.9);
        }
        for(let j=0;j<6;j++){
            const d=t+.087-.038*j;if(d<0||d>.48)continue;
            const p=sin(PI*d/.48),dir=j%2?-1:1;
            const sweep=dir<0?.73:1.04;
            put(g,dir*d*113*sweep,7,dir*(.76+.74*d)*sweep,0,p*(1-j*.1)*(.92+.18*dir));
            const h=94+42*sin(1+j);
            D(g,`M-13 8Q34 -14 14 -61L35 -43Q47 -82 97 ${-h}Q64 -74 72 -47L84 -56Q63 -12 119 -20Q75 10 5 10`,R(g,0,-h,0,17,'#eaffea','#67dfdb','#178fb673'));
            L(g,`M-6 2Q33 -19 20 -56L34 -42Q46 -79 95 ${-h}`,pearl,2.4);
            g.restore();
        }
        g.restore();
    }
    // Droplets inherit part of the velocity at release, never the
    // current position of the fish. Once detached they fall independently.
    function shed(g,t,id,m){
        if(m.age<.12||m.age>m.land+.12)return;
        const r=rnd('wake '+id);
        for(let i=0;i<(id===0?72:13);i++){
            const age=m.land*(.145+.37*r()**2),dt=m.age-age;
            const along=-m.k*(59+93*r()),side=m.k*(r()-.47)*114;
            const speed=m.speed*(.24+.52*r()),fall=.24+.57*r(),d=m.k*(.61+1.57*r()**2);
            if(dt<0||dt>.63)continue;
            const p=flight(t-dt,id);
            const x=p.x+along*cos(p.tilt)-side*sin(p.tilt)+dt*speed;
            const vy=m.gravity*(age-m.land*.5)*fall;
            const y=p.y+along*sin(p.tilt)+side*cos(p.tilt)+dt*(vy+1078*dt);
            if(y>=m.sea)continue;
            const tilt=Math.atan2(vy+2156*dt,speed);
            alpha(g,1-s(.29,.63,dt),()=>{
                E(g,x,y,d*1.72,d,'#9bede6cb',tilt);
                E(g,x-.31*d,y-.46*d,d*.89,d*.52,pearl,tilt);
            });
        }
    }
    function leap(g,t,u){
        Dusk.horizon(g,9.3+t,565,24+47*u,352,1,.83);
        glow(g,353,476,425,'#ffbd665a');
        glitter(g,t,334,741,186,225,'#fdb656',258,613);
        for(let j=launches.length-1;j>=0;j--){
            const m=flight(t,j);
            const {age,start,sea,k,x,y,spread,tilt,a,land,speed}=m;
            if(age<-.34||age>land+1.87)continue;
            if(age<land+.35){
                shed(g,t,j,m);
                if(j===0)ripple(g,t,c=>{
                    put(c,0,sea*1.79,1,0,-.79);
                    fish(c,x,y,k,tilt,a,spread,true,m);c.restore();
                },.49,23,sea);
                g.save();g.beginPath();g.rect(-5,-5,1610,sea+11);g.clip();
                if(j===0)PortraitCel(g,c=>fish(c,x,y,k,tilt,a,spread,true,m));
                else fish(g,x,y,k,tilt,a,spread,false,m);
                g.restore();
            }
            spray(g,age,start,sea,k,j);
            spray(g,age-land,start+land*speed,sea,k,j+218);
        }
        wash(g,t,797,.86);
        Dusk.flecks(g,t+1.23,88);
    }
    return {fish,flight,count:launches.length,route,pass,below,leap,ripple,glitter,wash,spray,shed};
})();
