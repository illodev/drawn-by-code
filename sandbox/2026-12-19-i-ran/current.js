// The cloud lifts from the crossing. Stay on the axis of the last
// two rows of lanterns, then follow the envelope into open water above.
const Current=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab}=Gouache;
    const pal=[[21,28,63],[31,51,88],[56,84,124],[83,138,169],[131,220,212],[232,249,210]];
    function bank(g,x,y,k,dir=1,opacity=1,crest=false){
        if(opacity<.003||x+k*780<0||x-k*780>1600||y-k*382>900)return;
        alpha(g,opacity,()=>{
            put(g,x,y,dir*k,0,k);
            plate(crest?'low scud':'night swell',-780,-382,1560,crest?897:764,1,c=>LevantSky.banks(c,pal,[
                [632,318,172,.92],[359,382,146,.77],[987,384,145,.73],[807,403,193,.87],
                [1213,412,97,.58],[510,415,150,.72],[235,445,93,.59],[1033,497,124,.51],
                [1112,336,84,.61],[1340,469,69,.36],[148,480,51,.57],[898,293,59,.72],
                ...(crest?[[727,531,162,.87],[538,568,143,.85],[359,572,98,.72],
                    [623,681,119,.84],[768,708,122,.78],[452,645,83,.68]]:[])
            ])).draw(g);
            g.restore();
        });
    }
    function trails(g,t,x,y,k,n=68){
        const r=rnd('flying plankton');
        for(let i=0;i<n;i++){
            const offset=r(),speed=r()*2.2+1.6,v=(t/speed+offset)%1;
            const a=v*PI,w=1.6+7.61*r()**4,z=(r()-.5)*234;
            const px=x-k*(v*951+51*r()),py=y+k*(z+89*sin(5*v+i)-239*v*v);
            alpha(g,sin(a)**.72,()=>{
                E(g,px,py,w*k,.58*w*k,i%3?'#aafce3ad':'#fff3c9',-.28+.51*v);
                if(i%11===1)Harbour.gold(g,px,py,w*k*2);
            });
        }
    }
    // A fan of cold vapour breaking into individual luminous drops.
    function breath(g,n,x,y,k,angle){
        const t=(n-94)/24;
        if(t<=0||t>1.91)return;
        put(g,x,y,k,angle);
        const r=rnd('blow');
        for(let j=0;j<644;j++){
            const age=t-.48*r()**1.5,speed=314+367*r();
            const drift=-34-616*r()**1.94+(j%4?0:172),w=1+3.1*r()**3;
            if(age<0||age>1.32)continue;
            const dx=age*drift-183*age**2,dy=-age*speed+239*age*age;
            alpha(g,1-s(.52,1.31,age),()=>{
                const theta=Math.atan2(478*age-speed,drift-366*age);
                if(j%4===0)glow(g,dx,dy,(17+93*age)*w*.36,'#98fff729');
                dab(g,dx,dy,w*(3-1.6*age),w*.66,j%3?'#bdfffccc':'#fff6c1',theta);
                if(j%47===0)Harbour.gold(g,dx,dy,w*3.1);
            });
        }
        g.restore();
    }
    function approach(n){
        const v=n-79,t=n/24;
        const x=31+v*15.3+47*sin(v*.049)-328*(1-s(50,84,n)),y=526-140*s(67,124,n)+82*s(121,165,n);
        const angle=-.29+.48*s(78,154,n),k=.925;
        return {x,y,k,t,angle};
    }
    // Tilt from the vanishing point. Hold the focal length and the
    // horizon-relative altitude of each bank as the camera looks up.
    function skyMarks(n){
        const lift=804*s(2,106,n), h=560+lift, follow=s(86,162,n);
        const drift=n*.61+68*follow;
        return {lift,h,pan:31+68*follow,
            far:[137-drift,-499+lift,.97],
            east:[1649-drift,-331+lift,.66],
            near:[-128-drift-.32*n,-129+lift,1.2]};
    }
    function cloud(g,local,progress,f){
        const n=f-2898,t=n/24,{lift,h,pan,far,east,near}=skyMarks(n);
        const clock=t+119/24,slide=s(76,155,n);
        const v=(n-79)/24;
        Dusk.horizon(g,23+clock,h,pan,895,1,1,lift);
        const island=883-(pan-31);
        Evening.beacon(g,clock+9.9,island,h-208+6*cos(clock*1.3),.566,1,.48*(1-s(0,37,n)));
        Shoal.glitter(g,clock,island+77,h+108,127,148,'#ff9b36',529,46);
        bank(g,...far);
        bank(g,...east,-1);
        if(n>=48){
            const m=approach(n),{angle,x,y,k}=m;
            glow(g,x+94,y-131,647,'#59f7e837');
            trails(g,t,x-147,y+17,.99,143);
            const ry=-131+12*Whale.spine(t).bank;
            breath(g,n,x+k*(259*cos(angle)-ry*sin(angle)),y+k*(259*sin(angle)+ry*cos(angle)),k,angle);
            PortraitCel(g,c=>Whale.draw(c,t,x,y,k,angle,1,.36));
        }
        for(let j=0;j<7;j++){
            const b=sin(43*j);
            Shoal.pass(g,v,-.23+.34*j,1.83+.24*b,[-129,762+b*186,521,743+209*b,1198,339+b*217,1749,196+161*b],.23+.082*b,j);
        }
        bank(g,...near,-1,s(0,24,n),true);
        alpha(g,s(47,83,n)*(1-slide),()=>trails(g,t+.2,480,419,1.04,104));
        Jetty.avenue(g,n+119,h);
        const lx=800+53*sin(clock*2.7+.27)+317*s(12,75,n)+255*s(75,111,n)-218*s(110,135,n)+572*s(131,164,n);
        const ly=432+24*sin(8*clock)-72*sin(clock*2.64)-163*s(0,47,n)+233*s(47,93,n)+153*s(98,126,n);
        Reply.letter(g,clock,lx,ly,.304+.26*lift/804+.21*slide,.26*cos(clock*3.4)-.21+.53*s(28,66,n)-.46*s(101,121,n),1,1);
        Dusk.flecks(g,t+5,99);
    }
    function detail(n){
        const u=n/79,t=n/24;
        const x=452+597*s(-18,112,n),y=373-85*sin(u*PI)+24*cos(t*3);
        const angle=.15-.32*s(2,81,n),k=2.49+.46*s(-2,77,n);
        const lx=1719-1943*u+103*sin(5.34*t)*sin(PI*u);
        const ly=519-76*sin(2.6*t)-159*u+27*cos(7*t);
        const open=Harbour.blink(t,2.1);
        return {x,y,k,angle,lx,ly,open,look:Math.tanh((lx-x)/310)};
    }
    function eye(g,t,u,f){
        const m=detail(f-3056),{x,y,k,angle,lx,ly,open,look}=m;
        Dusk.sky(g,t+34.6,1174,55,481,1,1);
        bank(g,1363-57*t,836,.89,-1);
        const xx=x-k*(Whale.eyeX*cos(angle)-Whale.eyeY*sin(angle));
        const yy=y-k*(Whale.eyeX*sin(angle)+Whale.eyeY*cos(angle));
        PortraitCel(g,c=>Whale.draw(c,t+158/24,xx,yy,k,angle,open,look,true));
        glow(g,lx,ly,371,'#f9c25253');
        Reply.letter(g,t+277/24,lx,ly,1.14+.32*s(.05,.81,u),.12*sin(5*t)+.21*cos(3*t),1,1);
        trails(g,t+6,lx-138,ly,.68,39);
        Dusk.flecks(g,t+11,54);
    }
    function look(g,t,u,f){
        const dart=s(2,12,t*24),dip=s(20,40,t*24);
        const x=668-40*dart+204*dip,y=448-34*dart+167*dip;
        Dusk.sky(g,15+t,1024,23,79,1,1);
        bank(g,1491-39*t,787,.71);
        const o=Movement.pose(148+t*24,t+26,'quay');
        Object.assign(o.p,{turn:.087-.07*dart,tilt:-.39+.32*dip,look:.84-.62*s(.27,.72,u),
            side:.58+.31*dart,effort:.16+.54*dip,breath:.29-.22*dart+.17*dip,
            brow:1.04-2.42*dart,awe:.66*(1-dart),smile:.56*dart-.43*dip,
            open:Harbour.blink(t,.47),wind:.87+.31*dip,sweep:.71*sin(4*t)+.35*dip,seaLight:.93});
        PortraitCel(g,c=>Stride.portrait(c,x,y,5.6-.61*dip,o),
            {lamp:x+386-414*u,warm:.78-.48*dip,water:.7});
        trails(g,t+9,1621,305,.96,56);
        Dusk.flecks(g,t+17,137);
    }
    return {cloud,eye,look,bank,trails,approach,detail,skyMarks};
})();
