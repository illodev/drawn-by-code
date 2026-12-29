// From the shadow of the mail boat to the surface of the same rock pool.
// Light catches the two missing petals in the little gaps on the daisy.
const Shallows=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {sky,cumulus,light,rush,veil}=Daybreak;
    const {letter}=Homeward;
    const sun='#fffbcf',salt='#dcfff0',marine='#102751';
    function descent(t){
        const u=t*24/80,v=s(.43,1.04,u),crest=sin(PI*s(-.09,.86,u));
        return {x:201+1046*u+207*sin(u*4.63),
            y:534-276*crest+44*sin(t*4.86)+236*v,
            k:1.04+.787*crest+.19*sin(4*u),
            tilt:-.352*cos(PI*u)+.079*cos(5.11*t)+.26*v};
    }
    function dive(g,t,u){
        const dy=-401*s(.14,1.18,u);
        const [a,b]=sky(g,t+9,710*u,dy,1256,354,.14);
        cumulus(g,1420-607*u,561+dy,.94,0);
        cumulus(g,406-421*u,803+dy,.91,1);
        cumulus(g,1753-629*u,946+dy,1.26,1,-1);
        light(g,a,b,.85);
        const y=330+dy+36*sin(t*1.94)-296*u;
        put(g,673-706*u,y,1.224,-.056+.041*cos(1.74*t));
        Keel.draw(g,t+315/24,false);g.restore();
        veil(g,581-429*t,y+73,1.11,.61);
        light(g,a,b,.57);
        for(let i=0;i<8;i++){
            const x=1175+431*sin(6.11*i)+324*t+82*i;
            const y=513+214*sin(i*7.14+2*t)+dy;
            if(x<1760)Mail.letter(g,t,x,y,.36+.11*cos(i*24),-.117+.21*cos(t*4.5+i),1,i);
        }
        const m=descent(t);
        const r=rnd('a long dive');
        for(let j=0;j<68;j++){
            const v=(t*1.04+r())%1,p=descent(t-.83*v);
            const x=p.x-111-v*504,y=p.y+132*(r()-.5)-126*v;
            alpha(g,sin(v*PI),()=>{
                E(g,x,y,2+r()*4,1+r()*2,sun,-.43);
                if(j%9===1)Harbour.gold(g,x,y,8);
            });
        }
        letter(g,t+11,m.x,m.y,m.k,m.tilt);
        const rise=s(.42,1.09,u);
        cumulus(g,391-1028*u,897-376*rise,1.27,2);
        cumulus(g,2520-1412*u,1306-921*rise,1.84,0);
        cumulus(g,1891-1696*u,1584-900*rise,1.59,1,-1);
        veil(g,2821-2248*u,1046-594*rise,2.1,.94);
        rush(g,t,1.31);
        alpha(g,s(.73,1.07,u),()=>B(g,0,0,1600,900,R(g,0,763,0,41,'#c8fff3','#fffbd3','#fff9d8')));
    }
    // Light and dark patches below the surface are in world space.
    // The broken marks across them belong to the moving surface.
    function sand(c){
        const {width:w,height:h}=c.canvas;
        const img=c.createImageData(w,h),p=img.data;
        const palette=[[5,52,98],[10,104,151],[3,147,178],[22,178,180],
            [73,211,182],[160,233,191],[251,233,156]];
        for(let y=0,d=0;y<h;y++)for(let x=0;x<w;x++){
            const a=fbm(x*.0035,y*.0046),b=fbm(.013*x+37,.011*y+.43*a),f=noise(x*.21,y*.23);
            const z=clamp(.17+x*.000183+y*.000188+.27*a+.17*b+.017*f+.091*sin(.004*x+.008*y+.83*a));
            const j=min(5,Math.floor(6*z)),q=6*z-j;
            for(let k=0;k<3;k++)p[d++]=mix(palette[j][k],palette[j+1][k],q)+4*f+7*b;
            p[d++]=255;
        }
        c.save();c.resetTransform();c.putImageData(img,0,0);c.restore();
        const r=rnd('coral heads');
        for(let j=0;j<94;j++){
            const x=r()*2410,y=r()*1120;
            if(noise(x*.002,y*.004)<.12)continue;
            for(let i=0;i<237;i++){
                const v=r()**.59,a=i*2.39,b=x+v*199*cos(a),e=y+v*111*sin(a)+59*noise(x*.012,a);
                const w=r()**2*14;
                dab(c,b,e,w,2+r()*8,'#103e593b',.59*cos(i));
                dab(c,b+1,e-3,w*.71,1+r()*3,'#ecf28544',.58*cos(i));
            }
        }
        for(let j=0;j<23572;j++){
            const x=r()*2417,y=r()*1078,w=r()**3*26;
            dab(c,x,y,w+.41,.29+r()*2.13,j%4?'#003c6f22':'#f3fde83c',.16*noise(x*.01,y*.01));
        }
        scumble(c,1.71,1.4);
    }
    function lace(g,t,dx,y,k){
        const r=rnd(1531);
        const crest=x=>y-k*(31*sin(x*.016+t*1.66)+77*noise(x*.007,t*.69)+
            12*noise(.061*x,t*2.4)+7*noise(.178*x,t*1.3));
        put(g,-dx,0);
        const path=[];
        for(let x=0;x<=2420;x+=3)path.push([x,crest(x)]);
        D(g,'M'+path.join('L')+`V${y+98}H0Z`,R(g,0,y-33,0,y+97,'#deffecb3','#aeffe600'));
        L(g,'M'+path.join('L'),'#f7ffdecd',3.31*k);
        for(let i=0;i<2128;i++){
            const x=r()*2427,y=crest(x)+k*(r()**3*84-7+8*sin(t*3+i));
            dab(g,x+21*sin(2*t+i),y,r()**3*24+.63,1+2.94*r(),i%4?'#ffffd8a6':'#57d6c477',.31*cos(i));
        }
        g.restore();
    }
    function under(g,t,dx,k){
        const r=rnd(421);
        for(let i=0;i<74;i++){
            const x=15+211*t-dx+1935*r(),y=346+316*sin(x*.004+.73*t)+99*r()+77*sin(t*3+i);
            const z=(.059+.093*r())*k;
            put(g,x,y,z,.29*sin(x*.004+t+.46*i));
            const flick=18*sin(18*t+i);
            D(g,`M-83 -7Q42 -53 98 0Q49 41 -87 5L-134 ${23+flick}L-118 ${flick}L-139 ${-27+flick}Z`,
                '#0733587a');
            L(g,'M-49 -14Q11 -34 64 -11','#a4f6c98a',6);g.restore();
        }
    }
    function shadow(g,t,u){
        const dx=648*u;
        put(g,-dx,-58*u);
        plate('peacock shallows',0,0,2424,1080,.9,sand).draw(g);
        g.restore();
        under(g,t,dx,.91);
        // Foreshorten the silhouette away from the rising sun.
        Shoal.ripple(g,t,c=>{
            put(c,-86+1824*u,773-92*u,.897,-.093,.762);
            c.transform(1,0,.37,1,0,0);
            Keel.draw(c,14.2+t,false);
            c.restore();
            c.globalCompositeOperation='source-in';B(c,0,0,1600,900,'#142250');
        },.52,12);
        lace(g,t,dx,72-123*u,.84);
        lace(g,t+.44,dx,923-216*u,1.15);
        Shoal.wash(g,t,0,.63);
        Shoal.glitter(g,t,1031-424*u,468,237,682,sun,784,83);
        Tide.flecks(g,t,144);
        const x=103+1574*u,y=228+363*u-106*sin(PI*u),k=.92+.41*u;
        const angle=.29-.22*cos(PI*u)+.13*sin(5*t);
        put(g,x-181+122*u,y+174-95*u,k,angle,.72*k);
        E(g,0,0,105,46,'#0e40693a');
        glow(g,0,0,119,'#10335a55');g.restore();
        letter(g,t+14.33,x,y,k,angle,{yaw:.92,h:.83});
        veil(g,451-2042*u,131+256*u,1.91,.54);
        alpha(g,1-s(-.08,.43,u),()=>B(g,0,0,1600,900,R(g,0,763,0,41,'#c8fff3','#fffbd3','#fff9d8')));
    }
    function skim(t){
        const q=t-2.46;
        const x=34+482*t+324*sin(.951*t)-91*s(1.71,2.52,t)+713*max(0,q)**2;
        const y=361-220*sin(PI*s(-.18,2.91,t))+393*Math.exp(-5.96*q*q)+19*sin(9*t);
        return {x,y,k:1.04+.33*cos(1.46*t),tilt:-.17*cos(3*t)-.41*s(2.39,3,t),
            h:.92-.39*Math.exp(-8*q*q),phase:10.97*t+1.23};
    }
    function skip(g,t,u){
        Coast.sea(g,t,426,-122+261*u,false);
        B(g,0,604,1600,305,R(g,0,604,0,909,'#13bbae00','#00b9b367','#0c87a6'));
        glow(g,1254,394,519,'#ffec8980');
        Shoal.wash(g,t,524,.78);
        Shoal.glitter(g,t,1284-142*u,675,293,289,sun,505,42);
        const j=1.12*t,m=Shoal.flight(j,0),{age,land,sea,tilt,a,spread,k,x,y}=m;
        const p=skim(t),post=c=>letter(c,t,p.x,p.y,p.k,p.tilt,p);
        const gold=c=>Shoal.fish(c,x,y,k*.724,tilt,a,spread,true,m);
        Shoal.ripple(g,t,c=>{
            put(c,0,sea*1.72,1,0,-.72);
            if(age>-.22&&age<land+.23)gold(c);
            post(c);c.restore();
        },.46,21,sea);
        if(age>-.22&&age<land+.24){
            Shoal.shed(g,j,0,m);
            g.save();g.beginPath();g.rect(0,0,1600,sea+8);g.clip();
            PortraitCel(g,gold);g.restore();
        }
        Shoal.spray(g,age,m.start,sea,k,0);
        Shoal.spray(g,age-land,m.start+land*m.speed,sea,k,218);
        post(g);
        Shoal.spray(g,t-2.46,skim(2.46).x-44,sea,.68,271);
        lace(g,t,752*u,956-28*u,1.02);
        Tide.flecks(g,t,98);
    }
    function close(t){
        const {vera:p,mara:m}=Homeward.company(3.41+t);
        const lean=s(.18,1.37,t),answer=s(.51,1.73,t),exhale=s(1.57,2.93,t);
        p.open*=1-s(.7,1.03,t);
        p.tilt+=.125*lean-.069*exhale;p.smile+=.08*lean;
        p.x+=24*lean;p.y+=27*lean-14*exhale;
        m.open*=1-s(1.17,1.52,t);m.x-=15*answer;m.y+=27*answer-7*exhale;
        m.nod=.24*answer;m.tilt-=.088*answer;m.smile+=.058*answer;
        return {p,m};
    }
    function circle(g,t,u){
        const age=t-.36;
        Tide.water(g,9.17+t,c=>{
            const {p,m}=close(t);
            put(c,790,432,1.01-.132*u);c.translate(-761,-426);
            Keeper(c,m.x,m.y,1.946,54+t,m.smile,m.look,m.tilt,m.open,m.nod,m.turn,m.voice,
                {eyes:m.eyes,slope:.012*cos(t*3),sun:.48});
            Delivery.traveller(c,34.41+t,1,p,3.59,1.24);
            c.restore();
        },max(0,age),.123);
        for(let i=0;i<4;i++)Tide.ring(g,age-.125*i,689,852,931,.74);
        Tide.rim(g,false);
        const breeze=sin(3*t);
        Tide.daisy(g,1117-161*s(.06,1,u),584+49*sin(2.33*t)+65*u,1.78,.32*t+.18*breeze);
        Tide.daisy(g,624+181*s(-.09,.98,u),717-62*u+17*breeze,1.44,.37*t-.16*breeze);
        if(age<.38){
            letter(g,t,719+2071*(t-.186),724+125*sin(5*t)-308*t,1.89,-.27,{h:.49});
            if(age<0&&age>=-.19){
                const y=852+age*(834+1250*age);
                E(g,689+420*age,y,7,10,'#b2f6f7',-.43);
                E(g,686+420*age,y-3,3,3,sun);
            }
        }
        if(age>=0)Shoal.spray(g,age,689,852,.37,4);
    }
    return {dive,descent,shadow,sand,lace,skip,skim,close,circle};
})();
