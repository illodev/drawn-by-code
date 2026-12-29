// The shore path, passing shadows, and the wind's path through the flowers.
const Cape=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    function petal(g,x,y,w,a,col){
        put(g,x,y,w,a);
        D(g,'M-8 -3Q-7 -10 -3 -7Q4 -9 6 -4Q12 -4 9 2Q3 10 -6 5Z',col);
        D(g,'M-7 -3Q-2 2 6 -4Q3 5 -4 5Z','#f293362b');
        E(g,1,1,3.8,2.1,col==='#fff5cd'?'#ffbf2c':'#712332');
        g.restore();
    }
    function pollen(g,t,speed,n=60){
        const r=rnd(29);
        for(let i=0;i<n;i++){
            const z=.14+r(),x=(((r()*2400- t*(speed+z*381))%2400)+2400)%2400-320;
            const y=940-960*r()+59*z*sin(i+t*2.7)+47*sin(i+t*1.1);
            dab(g,x,y,z*13,z*(1+4*abs(sin(t*6+i))),i%4?'#ffe791cc':'#fffad3',.9*sin(i+t*6));
        }
    }
    // A repeat is 3,200 units. Move a different distance for each depth.
    function tiles(g,id,x,y,fn){
        const w=3200,o=(x%w+w)%w,im=plate(id,0,-332,w,742,1,fn);
        for(let u=-o;u<1700;u+=w){
            put(g,u,y);im.draw(g);g.restore();
        }
    }
    function road(g,f,t,close=false){
        const d=f*Movement.stride;
        const k=close?3.17:1;
        put(g,800,close?660:773,k);g.translate(-800,0);
        tiles(g,'causeway',d,0,c=>{
            const r=rnd(22);
            B(c,0,-123,3200,570,R(c,0,-123,0,254,'#d99c5c','#ffe1a0','#f4be72','#d48950'));
            for(let i=0;i<6400;i++){
                const x=r()*3200,y=-115+r()*395;
                dab(c,x,y,1+r()**3*40,1+r()*2,r()>.36?'#9964422e':'#fffee354',-.02);
            }
            for(let i=0;i<320;i++){
                const x=r()*3200,y=-110+r()*384;
                dab(c,x,y,r()*11,3,'#965d40b5',-.14);dab(c,x+2,y-2,r()*8,2,'#fff2b7',-.06);
            }
            for(let x=0;x<3200;x+=400){
                B(c,x,-197,400,81,'#9b9380');
                B(c,x,-205,398,16,'#fbedbd');
                B(c,x+4,-188,396,8,'#696572');
                B(c,x,-194,4,73,'#726b6e');B(c,x+4,-178,6,59,'#beb79c');
                for(let i=0;i<186;i++)dab(c,x+r()*399,-174+r()*49,r()*20,1+r()*4,r()>.5?'#5350684a':'#ffe6ad50',r()-.9);
            }
            for(let x=0;x<3200;x+=14){
                const y=-111+sin(x*.01)*4,h=3+max(0,noise(x*.011,0)+.1)*190;
                for(let i=0;i<11;i++)dab(c,x+r()*26,y-r()*h,r()*17,3+r()*8,['#194c43','#316836','#749630','#9ea530'][i%4],-2.28+r());
                if(h>40)petal(c,x,y-r()*h,.26+r()*.4,r(),'#fff5cd');
            }
            scumble(c,1.3,.74);
        });
        // Hard shadows cast by the stepped railing and utility poles.
        for(let x=494-(d+170)%1710;x<2770;x+=1710)
            D(g,`M${x} -199l49 1l-5 80l-536 447h-138l634 -447Z`,'#543f613f');
        g.restore();
    }
    function wire(g,f){
        const x=2010-f*.57*Movement.stride;
        for(const y of [5,51,60]){
            L(g,`M${x-2110} ${y-110}q1055 409 2110 0q1055 409 2110 -28`,'#284254',3.3);
        }
        for(const u of [x-2110,x,x+2110]){
            if(u<-160||u>1760)continue;
            put(g,u,0,1,.038);
            B(g,-22,-55,45,641,R(g,-22,0,23,0,'#383542','#715352','#bb784a'));
            B(g,11,-50,4,640,'#f5b667');
            for(const y of [64,346,361])B(g,-26,y,52,10,'#322f3b');
            B(g,-93,26,184,19,'#664841');
            for(let i=-1;i<2;i+=2){
                for(let j=0;j<3;j++)E(g,i*71,-3+11*j,13,6,'#244652');
                B(g,i*71-9,-4,18,6,'#90a796');
            }
            g.restore();
        }
    }
    function dust(g,f,close){
        const k=close?3.17:1,y0=close?660:773,ox=close?800:680;
        for(const foot of Movement.road){
            const age=f-foot.f;
            if(age<0||age>14)continue;
            const r=rnd(49+foot.f);
            for(let j=0;j<16;j++){
                const v=age-r()*1.7;
                const x=ox+k*(foot.x-f*Movement.stride-r()*v*10+38*r()-17);
                const y=y0-k*(v*(4+r()*10)-.57*v*v);
                const size=2+r()*5;
                if(v<0||y>y0)continue;
                alpha(g,1-s(1,13,v),()=>dab(g,x,y,k*size,k*2.2,j%3?'#fff5c8':'#a07650',j*.83));
            }
        }
    }
    function verge(g,f){
        tiles(g,'verge',f*Movement.stride*1.14,918,c=>{
            const r=rnd(2);
            for(let j=0;j<4200;j++){
                const x=r()*3200,h=max(0,28+175*noise(x*.005,1)+r()*74);
                dab(c,x,54-h*.31,29+r()*86,6+r()*11,['#234a35','#497826','#7f9832','#b5bb2a'][j%4],-.18+h*.002);
                if(j%45===0)dab(c,x,-h*.35,31,9,j%2?'#f95d26':'#ffeb79',.018);
            }
        });
    }
    const hill=Movement.hill;
    function meadow(g,t,near){
        const r=rnd(near?545:667);
        if(!near)plate('cape',-20,500,1650,490,1.24,c=>{
            for(let x=-20;x<1604;x+=3){
                const y=hill(x)-19+16*noise(x*.017,11);
                B(c,x,y,4,520,R(c,0,y,0,y+244,'#afbd32','#65952f','#18483c'));
            }
            for(let j=0;j<23800;j++){
                const x=r()*1650-20,l=r(),y=hill(x)-23+12*noise(x*.031,13)+l*340;
                const z=clamp(.27+noise(x*.02,y*.029)*.43+r()*.5-l*.36);
                dab(c,x,y,4+r()*20,1+r()*4,['#123e3d','#216344','#518332','#8ca532','#c6c838','#f4d94c'][Math.floor(z*5.99)],-2.45+r()*1.69);
            }
            for(let j=0;j<1150;j++){
                const x=r()*1780-50,y=hill(x)-32+r()*253;
                petal(c,x,y,.13+r()**3*.49,r()-.5,j%3?'#fff5cd':r()>.5?'#ffb229':'#e54621');
            }
            scumble(c,1.56,.98);
        }).draw(g);
        const rng=rnd(near?27:286);
        for(let i=0;i<(near?600:970);i++){
            const x=rng()*1870-56,h=(near?91:31)*(.37+rng()*.95);
            const y=hill(x)+(near?104:24)+rng()*(near?155:56);
            if(y-h>921)continue;
            const a=x*.008+t*3.6+noise(x*.03,i)*1.5;
            const dx=-h*(.41+.34*sin(a)+rng()*.31),v=y-h+abs(dx)*.24;
            const col=near?['#113935','#1d5838','#397937','#62962c','#a8b338']:['#52752b','#729530','#93af30','#bfc038','#efcd4c'];
            D(g,`M${x} ${y}q-5 ${-h*.53} ${dx} ${v-y}Q${x+4} ${y-h*.53} ${x+h*.057} ${y}Z`,col[i%5]);
            if(i%8===0)petal(g,x+dx,v,(near?1.18:.35)*(.74+rng()*.86),.34*sin(a),i%3?'#fff5cd':'#ed4520');
        }
    }
    // Each tuft is rooted in the field. The wheel of the shoe folds the
    // grass first. Released stems spring back and take a few beats to settle.
    function vergeOfTrail(g,n,o){
        const {trail,prints,slope}=Movement;
        const r=rnd('sea oats'),cx=slope(n);
        const leaves=['#235638','#367133','#548634','#86a631','#b5bb3e','#d5ca4a'];
        for(let i=0;i<680;i++){
            const x=r()*868-44,base=trail(x)+3+r()*24;
            const size=(.32+r()*.70)*(28+22*noise(x*.04,6)+7*sin(x*.053));
            const wave=sin(n*.165-x*.017+1.6*noise(x*.01,9));
            let press=0,release=0;
            for(const foot of prints){
                const d=abs(x-foot.x-3);
                if(d>24||n<foot.f-1||n>foot.release+24)continue;
                const nearby=(1-s(6,23,d));
                const since=n-foot.release;
                const weight=s(-1,1,n-foot.f);
                press=max(press,nearby*weight*(1-s(0,5,since)));
                if(since>0)release+=nearby*sin(.59*since)*Math.exp(-.145*since);
            }
            const brush=(1-s(0,34,abs(x-cx)))*(1-o.brake);
            const bend=-.44+.25*wave-.27*r()+.48*brush-press*.66+.64*release;
            const top=base-size*(1-.57*press-.29*brush+.16*release);
            const end=x+bend*size,middle=x+size*bend*.23;
            const shadow=(1-s(6,55,abs(x-cx+6)))*(1-s(12,40,base-trail(x)));
            const tone=clamp(r()*.73+.19+.17*wave-.19*press-.26*shadow);
            D(g,`M${x-1.6} ${base}Q${middle-1} ${top*.59+base*.41} ${end} ${top}
               Q${middle+3} ${top*.47+base*.53} ${x+1.1} ${base}Z`,leaves[Math.floor(5.96*tone)]);
            if(i%18===0&&size>16)petal(g,end,top,.24+.26*r(),.36*wave-press,i%4?'#fff5cd':'#ed5628');
        }
        // Stems on the camera side of the foot get brushed aside, never
        // flattened under the sole. Keep a few in front even at rest.
        const tufts=rnd('outer edge');
        for(let i=0;i<129;i++){
            const root=tufts()*854-27;
            const y=trail(root)+7+tufts()*10;
            const high=18+tufts()*15+7*noise(root*.1,5);
            const lag=root-cx;
            const sway=.22*sin(n*.145+root*.026);
            const pass=(1-s(6,39,abs(lag+7)))*(1-o.brake);
            const back=lag<0?.35*sin(lag*.13)*Math.exp(.028*lag):0;
            const wind=-.34+sway+.54*pass+back;
            for(let j=0;j<6;j++){
                const x=root-5+tufts()*10;
                const h=high*(.49+.56*tufts()),dx=h*(wind+tufts()*.9-.4);
                const top=y-h*(1-.31*pass)+abs(dx)*.22;
                const bend=x+dx*.33;
                const col=leaves[Math.floor(tufts()*5.99)];
                D(g,`M${x-1.6} ${y}Q${bend-1.5} ${top+.37*h} ${x+dx} ${top}
                    Q${bend+2} ${top+.52*h} ${x+1} ${y}Z`,col);
                if(j===0&&i%7===0)petal(g,x+dx,top,.33,.2*sin(n*.2+i),i%3?'#fff5cd':'#ffc031');
            }
        }
        // Seeds flick off the toe. Their launch sites stay in world space.
        for(const foot of prints){
            if(foot.f<0||foot.final)continue;
            const age=n-foot.release;
            if(age<0||age>23)continue;
            const dice=rnd(foot.f*79+50);
            for(let j=0;j<9;j++){
                const t=age-dice()*2,dx=-(.55+dice()*2.9)*t;
                const x=foot.x+9+dx+5*sin(t*.24+j);
                const y=foot.y-7-(1.4+dice()*4.7)*t+.26*t*t;
                const w=1.3+2.7*dice(),h=.7+dice()*.76;
                if(t<0||y>trail(x)+2)continue;
                const c=['#d8dc57','#f1cb46','#a0b93b','#fff7cc'][j%4];
                dab(g,x,y,w,h,c,t*.47+j);
            }
        }
    }
    return {pollen,road,wire,dust,verge,hill,meadow,vergeOfTrail};
})();
