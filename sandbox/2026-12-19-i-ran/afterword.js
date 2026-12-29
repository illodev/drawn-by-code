// Two stems, one letter. The stems part, then bow towards each other
// just as the two heads did inside the porthole.
const Afterword=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const outline='#30322c',edge='#8a5d44',light='#fff9ca';
    function growth(t,side){
        const age=t+(side<0?.075:-.273),reach=s(-.1,1.77,age);
        const sprout=s(-.1,.51,age),open=s(1.33,2.43,age);
        const a=max(0,age-1.62),nod=sin(7.23*a)*Math.exp(-1.83*a);
        const bow=s(2.27,3.54,age),lift=s(3.21,4.2,age);
        const wind=reach*(16*sin(t*2.81+side*.17)+7*sin(t*5.08+.31*side)+23*s(3.52,4.58,t));
        const root=673+side*22;
        const x=root+wind+side*(143*reach+39*nod-56*bow+18*lift);
        const y=864-(472+31*side)*reach-36*nod-21*open+19*bow+4*wind*.39;
        return {age,side,root,x,y,sprout,reach,open,nod,wind,bow,lift,
            tilt:-side*(.136+.22*bow-.11*lift)+.003*wind+.15*side*nod};
    }
    function stem(m,v){
        const {root,side,x,y,reach,wind}=m;
        const h=864-y,turn=side*reach*(181-31*m.lift);
        return [mix(root,x,v*v*(3-2*v)) + 3*v*(1-v)*(v*turn-(1-v)*27*side*reach+wind*.14),
            864-h*(.92*v+.08*v*v)];
    }
    function leaf(g,k,side,a,t,i){
        if(k<.01)return;
        put(g,0,0,k*side,a,k);
        const h=-43+21*cos(t*4.78+i)+11*cos(t*2.41+i*.67);
        const path=`M0 2Q24 -7 36 -29L47 -26L44 -35Q66 -56 91 -48L87 -56
            Q132 -61 169 ${h}Q141 ${h-3} 117 -19L115 -24Q91 -7 63 -6L70 -13Q45 -10 32 -6Z`;
        g.save();
        g.clip(D(g,path,R(g,34,2,58,-62,'#1c5440','#469542','#97c04c','#efe07a'),outline,2));
        D(g,`M6 3Q77 -36 164 ${h}Q115 ${h-12} 83 -25L89 -30Q48 -14 10 5Z`,'#205844a0');
        const r=rnd(928+i);
        for(let j=0;j<116;j++)dab(g,150*r(),-r()*61,1+r()*7,.7+r()*2,j%2?'#e4f29b55':'#143c3954',-.46);
        L(g,`M0 1Q83 -41 162 ${h}M36 -15L52 -36M69 -27L84 -44M93 -32L111 -45M59 -21L78 -18M91 -29L110 -28`,'#d7dc79',1.72);
        L(g,'M43 -29Q57 -48 88 -47M76 -39L83 -42',light,1.4);
        g.restore();g.restore();
    }
    function stemArt(g,t,m,shade){
        const {age,side,sprout,reach,x,y}=m;
        const path='M'+Array.from({length:48},(_,i)=>stem(m,i/47)).join('L');
        L(g,path,shade?'#40122bbd':outline,14);
        if(shade)return;
        L(g,path,R(g,x,854,x,y,'#214531','#486c32','#6e9937','#529444'),10.5);
        put(g,2.7,-1);L(g,path,'#dcdf7d',2.2);g.restore();
        for(let i=0;i<4;i++){
            const start=.147+.183*i+.035*side,at=s(start,start+.51,reach);
            if(!at)continue;
            const v=start/max(start,reach),[a,b]=stem(m,v);
            const dir=i%2?-side:side;
            put(g,a,b);
            const roll=dir*(-.93+.97*at+.156*sin(4*t+i*.34+side)-.056*i);
            leaf(g,at*(1-.107*i)*(i%2?.74:1.04),dir,roll,t,i+side);
            g.restore();
        }
        // Sepals part at the rim of the bud and stay underneath the open corolla.
        put(g,x,y,sprout,m.tilt);
        for(let j=-2;j<=2;j++){
            const d=s(1.18,2.05,age+.059*j);
            put(g,0,4,.86,j*(.121+.847*d),.87-.21*d);
            D(g,'M-3 5C-29 -15 -19 -54 -1 -78Q18 -55 18 -33Q18 -6 -3 5Z',
                R(g,3,-76,-9,6,'#ebef97','#93c656','#36733d','#174337'),outline,1.64);
            L(g,'M-2 -2Q-8 -36 -1 -68M-4 -17L7 -34M-4 -27L-13 -44M-6 -43L4 -57','#e2f395',1.3);g.restore();
        }
        g.restore();
    }
    // Project the curved petal from the rim of the disc. The two painted
    // faces share a torn notch and a pair of tapering veins at the tip.
    function ray(g,d,w,turn,lit,bend){
        put(g,0,0,d/108,turn,w);
        const h=bend;
        const body=`M2 -1C27 -9 63 ${-28+h} 91 ${-21+h}Q110 ${-18+h} 108 ${-5+h}
            L106 ${-1+h}L109 ${1+h}Q106 ${17+h} 88 ${18+h}C56 ${22+h} 38 8 2 3Z`;
        D(g,body,R(g,9,0,99,-17,lit?'#e48a34':'#ca7738',lit?'#ffedab':'#e6b684',
            lit?'#fffae7':'#eadfdb','#fffdf2'),edge,1.58);
        D(g,`M21 5Q67 ${5+h} 105 ${-1+h}Q82 ${14+h} 58 ${11+h}L63 ${8+h}Z`,lit?'#f8d9886b':'#b4b1c698');
        L(g,`M15 0Q41 -3 87 ${-11+h}M32 1Q72 ${3+h} 100 ${-3+h}M59 ${5+h}Q81 ${10+h} 98 ${6+h}`,'#bd836875',1.09);
        L(g,`M49 ${-10+h*.48}Q81 ${-27+h} 99 ${-14+h}M87 ${16+h}Q98 ${14+h} 102 ${10+h}`,'#fffff8',2.87);
        g.restore();
    }
    function flower(g,t,m){
        if(m.age<1.17)return;
        const f=m.open+.042*m.nod;
        const radius=s(1.17,1.95,m.age);
        put(g,m.x,m.y,(1.13+.045*m.side)*radius,m.tilt);
        glow(g,-6,-2,152,'#ffe58f68');
        for(const front of [false,true]){
            const r=rnd(492+m.side);
            for(let j=0;j<15;j++){
                const a=(j-.57)*tau/15+.049*r()+.064*sin(m.side)+.056*cos(t*2.63+m.side);
                const len=107+r()*17,wide=.88+.16*r(),tuck=9*(r()-.47);
                const z=s(1.22+r()*.13,2.13+.31*sin(a),m.age);
                if((j>0&&j<=8)!==front)continue;
                const arc=1.426*(1-z)+.061*sin(t*3.47+j*1.41)*f-.08*m.nod;
                const x=cos(a)*cos(arc),y=.82*sin(a)*cos(arc)-.65*sin(arc);
                put(g,16*x,16*y);
                ray(g,len*Math.hypot(x,y),wide*(.54+.62*z),Math.atan2(y,x),j%4!==1,tuck+3*cos(t*3.81+j));
                g.restore();
            }
        }
        if(f>.001){
            const r=rnd(589+m.side);
            put(g,0,0,s(0,.61,f));
            E(g,1,1,34,28,'#a45222');
            E(g,1,-1,33,27,R(g,6,-25,-2,23,'#fff37d','#ffbd17','#ef771a','#c5531d'));
            for(let i=0;i<169;i++){
                const a=i*2.39996,d=30*Math.sqrt(i/169);
                const x=cos(a)*d,y=.81*sin(a)*d-1;
                dab(g,x,y,2.3+r()*1.7,1.62+r(),y>8&&i%3?'#bd481f':['#ffe845','#e4601a','#ffac18','#fff79e'][i%4],a);
                if(i%3===0)E(g,x+1,y-1.3,1.7,1.1,light);
            }
            L(g,'M-20 -17Q-5 -27 13 -22M-14 -12L-7 -16',light,2.9);
            g.restore();
        }
        g.restore();
    }
    function seeds(g,t,m){
        const r=rnd(81+m.side);
        for(let j=0;j<76;j++){
            const a=m.age-1.69-.71*r(),vx=r()*324-93,vy=58+207*r();
            const p=1+3.1*r(),d=1.26+r();
            if(a<0||a>=d)continue;
            const p0=growth(t-a,m.side);
            const x=p0.x+a*vx+16*sin(4*a+j),y=p0.y-a*vy+153*a*a;
            alpha(g,s(0,.21,a)*(1-s(.8,d,a)),()=>{
                dab(g,x,y,p*1.6,p,j%4?light:'#ffbe38',a*6+j);
                if(j%9===1)Harbour.gold(g,x,y,9);
            });
        }
    }
    function camera(t){
        const z=s(.02,2.28,t),pan=s(-.03,3.74,t);
        return {x:798-81*pan,y:581+254*z,k:2.155-1.155*z};
    }
    // illodev × Codex. Individual pulls of the pen, in writing order.
    // The seal comes from the same die as the one that travelled out to sea.
    const strokes=[
        [0,48,'M6 -23C1 -9 -1 8 15 -7L19 -11'],
        [1,5,'M9 -35l.8 -1.2',6.3],
        [1,109,'M18 -9C45 -36 38 -65 27 -40C18 -17 12 16 36 -11'],
        [3,112,'M35 -10C62 -39 54 -63 44 -39C34 -16 29 15 54 -11'],
        [5,86,'M69 -22C51 -26 47 8 62 -1C72 -7 76 -28 67 -24C62 -21 71 -9 83 -18'],
        [7,62,'M101 -19C91 -35 73 -6 81 -1C88 4 100 -13 104 -25'],
        [8,81,'M112 -49C106 -32 89 21 112 -10'],
        [10,85,'M112 -9C133 -13 131 -30 121 -23C108 -15 108 15 137 -10'],
        [12,74,'M138 -22Q133 5 142 -2C157 -13 153 -26 149 -23Q146 -15 163 -20'],
        [14,31,'M182 -24L199 -6',3.3],[15,34,'M201 -25L181 -5',3.4],
        [16,153,'M253 -32C270 -56 234 -53 222 -19C211 10 238 8 254 -13'],
        [19,86,'M270 -22C252 -26 248 8 263 -1C274 -7 278 -28 268 -24C263 -21 272 -9 284 -18'],
        [21,62,'M302 -19C292 -35 274 -6 282 -1C289 4 301 -13 305 -25'],
        [22,81,'M313 -49C307 -32 290 21 313 -10'],
        [24,85,'M313 -9C334 -13 332 -30 322 -23C309 -15 309 15 338 -10'],
        [26,67,'M335 -22C346 -30 344 14 373 -7'],
        [27,38,'M359 -24Q350 -19 334 0',3.8]
    ];
    function signature(g,t){
        const beat=24*(t-2.51),life=1-s(5.77,6.32,t);
        if(beat<=0||!life)return;
        g.save();
        g.globalAlpha*=life;
        put(g,536,151,1.26,-.026);
        g.lineCap='round';g.lineJoin='round';
        for(const [delay,length,d,w=4.2] of strokes){
            const part=clamp((beat-delay)/max(1.48,length/34));
            if(part<=0)continue;
            g.setLineDash(part<1?[length*part,300]:[]);
            put(g,-.7,1.68);
            L(g,d,'#13376287',w+1.23);g.restore();
            L(g,d,delay===14||delay===15?'#ffe196':'#fff7d6',w);
        }
        g.setLineDash([]);
        const press=s(28,32,beat),lift=s(32,38,beat);
        if(press){
            put(g,414,-20,1.36+.56*(1-press)+.095*lift,-.21);
            alpha(g,press,()=>Mail.wax(g,false));
            alpha(g,s(31,35,beat)*(1-s(35,44,beat)),()=>glow(g,-14,-11,15,'#ffffacdd'));
            g.restore();
        }
        g.restore();g.restore();
    }
    function bloom(g,t,u){
        const {x,y,k}=camera(t);
        PostRoad.coast(g,t+3.375,x,y,k);
        alpha(g,1-s(.29,1.44,t),()=>PostRoad.glimmer(g,41+21*t));
        const two=[growth(t,1),growth(t,-1)];
        g.save();g.clip(new Path2D('M75 10H1150V855L75 876Z'));
        for(const m of two){
            if(!m.sprout)continue;
            g.save();
            g.clip(new Path2D('M125 858V711Q156 498 466 498H790Q1080 496 1097 708V855Z'));
            g.clip(new Path2D('M0 0H1200V904H0Z M390 800Q655 788 962 797L958 860L391 871Z'),'evenodd');
            alpha(g,.56*m.sprout,()=>{
                put(g,-27,23);
                stemArt(g,t,m,true);
                E(g,m.x,m.y-22*m.sprout,20*m.sprout,36*m.sprout,'#50192aac',m.tilt);
                g.restore();
            });
            g.restore();
            stemArt(g,t,m,false);
        }
        for(const m of two)flower(g,t,m);
        g.restore();
        for(const m of two)seeds(g,t,m);
        g.restore();
        glow(g,1521,134,717,'#fff59927');
        alpha(g,s(0,1.25,t),()=>Cape.pollen(g,t-5.22,-469,33));
        const fade=s(4.79,6.37,t);
        alpha(g,fade,()=>B(g,0,0,1600,900,'#081124'));
        signature(g,t);
    }
    return {growth,stem,camera,bloom};
})();
