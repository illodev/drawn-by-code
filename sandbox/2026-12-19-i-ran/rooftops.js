// The west quarter. Paint small pieces of architecture in their own
// coordinates so the perspective is carried by the masonry underneath.
const Rooftops=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const dark='#342236',timber='#6e3933',lime='#ffe1a0';
    function tiles(g,r,j){
        const palettes=[['#c64529','#d45f32','#f67742','#b83928','#e15834'],
            ['#d46845','#e79050','#e46c37','#d65a34','#e88b4a'],
            ['#875065','#763842','#995047','#c8563a','#81383c']];
        const pal=palettes[j];
        B(g,0,0,512,512,'#682736');
        for(let l=-1;l<13;l++){
            const y=l*43;
            for(let i=-1;i<25;i++){
                put(g,i*22,y+1.9*r(),1,0,1.02);
                const shade=pal[Math.floor(r()*pal.length)];
                D(g,'M0 -7L23 -7L24 36Q13 45 0 39Z',shade,'#973531',.94);
                D(g,'M0 39Q8 31 16 38L14 0L6 -6L1 -3Z',R(g,0,0,17,0,'#742b2dbc','#ffce79c2','#f49e5b3b','#7b233149'));
                D(g,'M-2 42Q1 25 14 35Q8 32 6 39L4 44Z','#6b2932');
                L(g,'M0 39Q3 30 12 35L16 39L22 40','#ffb96a',1.45);
                if(r()<.7)L(g,`M7 3L6 ${11+r()*20}`,'#ffd57bba',1.73);
                for(let l=0;l<9;l++)dab(g,20*r(),35*r(),.7+r()*4,1,l%2?'#431e2864':'#ffd4917e',1.41);
                g.restore();
            }
        }
        for(let i=0;i<42;i++){
            const x=r()*512,y=r()*512;
            for(let j=0;j<26;j++)dab(g,x+21*r(),y+14*r(),2+r()*5,1.4,j%3?'#6a263478':'#ffb75995',r()*PI);
        }
        B(g,0,0,512,512,R(g,0,0,0,512,'#ffd28c4c','#d56d370d','#52153929'));
    }
    function stucco(g,r,j){
        B(g,0,0,512,512,['#eaa167','#f6a985','#ffebc5'][j]);
        for(let y=0;y<512;y+=32)for(let x=-42*(y/32%2);x<512;x+=84){
            const q=noise(x*.002+1,y*.004+j*25)+r()*.2;
            if(q<.21)continue;
            put(g,x,y);
            D(g,'M1 4L8 1H75L82 5L79 28L11 30L3 25Z',r()>.6?'#ad594772':'#d4825c87');
            L(g,'M3 28L73 29','#ffe8b766',3);g.restore();
        }
        for(let i=0;i<1300;i++){
            const x=512*r(),y=512*r();
            dab(g,x,y,3+r()**3*46,2+r()**3*23,i%2?'#fdf1ae29':'#c36e4721',r()*.43-.21);
        }
        for(let i=0;i<7700;i++)dab(g,512*r(),512*r(),1+r()**4*12,.45+r()*2,i%3?'#793a3231':'#fffcb56b',r()*.7-.35);
        B(g,0,0,512,512,R(g,0,0,42,512,[0,'#5c2335a2'],[.11,'#82363d71'],[.12,'#ba6e3c2b'],[.48,'#ec943e00'],[1,'#66203b42']));
    }
    function shutters(g,r,j){
        const open=j!==1,paint=['#225d5e','#3b6e68','#844335','#1d5046'][j],lit=j!==0;
        B(g,0,0,512,512,'#dca46f');
        B(g,6,6,500,500,'#673c40');
        B(g,130,13,252,486,'#4e3338');
        B(g,145,27,222,462,lit?R(g,161,10,295,434,'#ff9344','#ffe98d','#ffbe55','#f16e28'):
            R(g,150,0,236,520,'#303449','#496078','#96757b','#20263f'));
        if(lit){
            D(g,'M140 39L210 31Q269 218 198 317Q257 384 231 501H134Z M294 21Q277 202 328 330Q289 400 283 507H382V29Z','#fff0ad97');
            glow(g,239,250,184,'#fffdabcc');
        }else D(g,'M140 370L359 153V246L140 444ZM151 206L344 31L374 39L148 257Z','#fbdac16c');
        for(let k=0;k<4;k++){
            const y=95+103*k;
            B(g,144,y,228,13,dark);B(g,147,y,224,4,lime);
        }
        for(let x of [140,248,360]){
            B(g,x,32,14,452,dark);B(g,x,36,3,452,'#ffa559');
        }
        for(const x of open?[0,386]:[131,257]){
            B(g,x,0,126,512,'#332535');B(g,x+4,3,118,502,paint);
            for(let l=0;l<18;l++){
                const y=23+l*26;
                B(g,x+13,y,104,10,'#282137ab');B(g,x+12,y+9,100,6,'#ffd57f75');
            }
            for(let y of [81,390]){
                B(g,x+2,y,122,17,dark);E(g,x+15,y+9,5,4,lime);E(g,x+104,y+9,5,4,lime);
            }
            L(g,`M${x+6} 491V6h114`,'#ffc47daa',5);
        }
        B(g,0,0,512,512,R(g,0,0,50,450,'#4a1f3a98','#50273800','#ce8b3411'));
    }
    function garden(g,r,j){
        if(j===0){
            B(g,231,347,34,170,timber);
            for(let k=0;k<19;k++){
                const v=k/18;
                Coast.crown(g,r,256+11*sin(8*v),58+v*377,24+136*sin(v*2.9),42+53*v,true);
            }
        }else{
            for(let k=0;k<18;k++){
                const a=r()*tau,d=152*Math.sqrt(r());
                Coast.crown(g,r,256+d*cos(a),259+d*sin(a),66+r()*44,68+r()*37,j===2);
            }
            if(j===1)for(let i=0;i<317;i++){
                const a=r()*tau,d=165*Math.sqrt(r()),x=256+d*cos(a),y=222+d*sin(a);
                E(g,x,y,5+r()*14,8+r()*10,i%4?'#eb4c38':'#ffb461',a);
                E(g,x-4,y-4,5,4,'#ffe690');
            }
        }
    }
    function clock(g){
        B(g,0,0,512,512,'#f3c977');
        for(const [r,color] of [[252,dark],[230,'#b88343'],[222,dark],[214,'#ffdf97'],[140,'#d67c42'],[135,'#ffdfa1']])
            E(g,256,256,r,r,color);
        for(let i=0;i<60;i++){
            put(g,256,256,1,i*PI/30);
            B(g,-4,-206,9,i%5?16:56,dark);
            if(i%5===0)E(g,0,-128,5,5,timber);
            g.restore();
        }
        D(g,'M250 248L110 124L264 237L333 182L273 259L312 305L262 271L229 314Z',dark);
        E(g,256,256,21,21,dark);E(g,256,256,11,11,'#ffd05c');
    }
    function atlas(){
        return plate('west quarter swatches',0,0,2048,2048,1,g=>{
            for(let i=0;i<16;i++){
                const r=rnd(18314+i);
                put(g,i%4*512,Math.floor(i/4)*512);
                g.clip(D(g,'M0 0H512V512H0Z'));
                if(i<3)tiles(g,r,i);
                else if(i<6)stucco(g,r,i-3);
                else if(i<10)shutters(g,r,i-6);
                else if(i<13)garden(g,r,i-10);
                else if(i===13)clock(g);
                else{
                    B(g,0,0,512,512,i===14?'#416873':'#b77141');
                    for(let j=0;j<800;j++)dab(g,512*r(),512*r(),r()*61,1+r()*3,r()>.38?'#ffcd743d':'#291e373d',1.57);
                    for(let j=0;j<6;j++){
                        B(g,j*84,0,7,512,'#ffda8178');B(g,j*84+7,0,2,512,'#4223389a');
                    }
                }
                g.restore();
            }
            scumble(g,1.32,.81);
        }).canvas;
    }
    const uv=(i,u,v)=>[(512*(i%4)+5+502*u)/2048,(512*Math.floor(i/4)+5+502*v)/2048];
    const rect=[[0,0],[1,0],[1,1],[0,1]];
    function brushes(m,pos){
        function face(p,c,j=-1,pairs=rect){
            m.face(p.map(v=>pos(...v)),c,j<0?0:1,j<0?null:pairs.map(v=>uv(j,...v)));
        }
        function block(x,y,z,w,h,d,c,tex=-1){
            const a=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],b=a.map(([a,b,q])=>[a,b,q+d]);
            face(a,c,tex);face(b,c,tex);
            for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],a[j],b[j],b[i]],c,i%2?tex:-1);}
        }
        function mural(x,y,z,w,h,i,col='#ffffff'){
            face([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],col,i);
        }
        return {block,mural,face};
    }
    function house(m,r,X,Y,Z,angle,w,d,rise,near){
        const c=cos(angle),s=sin(angle);
        const point=(x,y,z)=>[X+x*c-z*s,Y+y,Z+x*s+z*c];
        const {face,block,mural}=brushes(m,point);
        const wall=3+Math.floor(r()*3),roof=Math.floor(r()*3);
        const paint=['#ffe9cb','#fffffa','#ffdebd','#c7cfee'][Math.floor(r()*4)];
        const trim=rnd('trim '+X),finish=Math.floor(trim()*4);
        const boxOfFlowers=(x,y,z,subtle=false)=>{
            block(x-11,y-1,z-5,22,4,6,subtle?'#915342':'#c05126');
            block(x-12,y-2,z-6,24,1.4,7,'#ffb261');
            mural(x-17,y-15,z-6.1,34,17,subtle?12:11);
            if(!subtle)mural(x-9,y-10,z-6.2,17,16,11);
        };
        const plant=r()>.5;
        const x=-w/2,z=-d/2,h=rise,cols=max(2,Math.round(w/56));
        block(x,h,z,w,342,d,paint,wall);
        for(const sign of [-1,1]){
            // Pitched clay surfaces and the plaster triangles under the end caps.
            const p=sign*(w/2);
            face([[p,0,0],[p,h+.3,z],[p,h+.3,-z]],paint,wall,[[.5,.1],[0,.5],[1,.5]]);
            const end=sign*(d/2+6);
            const quad=[[x-5,-2,0],[-x+5,-2,0],[-x+5,h+2,end],[x-5,h+2,end]];
            face(quad,'#ffffff',roof);
            block(x-6,h+1,end-2,w+12,4,4,timber);
            block(x-6,h+1,end-3,w+12,1.1,5,'#ff9b59');
            for(const e of [end,-end])face([[p+5*sign,-2,0],[p+5*sign,h+2,e],[p+5*sign,h+6,e],[p+5*sign,2,0]],'#b95336');
        }
        block(x-6,-4,-2.8,w+12,5,5.6,'#e4733b');
        block(x-6,-4.6,-1.7,w+12,1.2,2.1,'#ffcc7b');
        // A projecting cornice, fascia, downspout and its collar.
        block(x-3,h+6,z-3,w+6,3,6,'#ffdfa4');
        block(x+4,h+8,z-3.1,2.1,231,2.8,'#685052');
        for(let q=0;q<4;q++)block(x+3.3,h+23+q*63,z-3.6,3.8,2,3,dark);
        if(near){
            for(let i=1;i<24;i++){
                const v=x-5+(w+10)*i/23;
                // The raised seams run down to the gutter.
                face([[v-.8,-2.28,0],[v+.7,-2.28,0],[v+.7,h+2.6,z-6],[v-.8,h+2.6,z-6]],'#f4894c');
                block(v-1,h+.9,z-8,3,2,4,'#b84a30');
            }
            // Rounded barrel tiles along the ridge.
            const count=Math.ceil(w/10);
            for(let j=0;j<count;j++){
                const v=x-6+j*(w+12)/count,step=(w+12)/count;
                const pt=(a,X)=>[X,-1-4.31*sin(a),4.3*cos(a)];
                const shade=trim()>.28?'#cb5130':'#e57840';
                for(let l=0;l<5;l++){
                    const a=PI*l/5,b=PI*(l+1)/5;
                    face([pt(a,v),pt(a,v+step-.6),pt(b,v+step-.6),pt(b,v)],l===2?'#ffad54':shade);
                }
            }
            for(let i=1;i<cols*2;i++){
                const q=x+w*i/(2*cols);
                block(q-2,h+8,z-6,4,6,6,'#9b5838');
            }
        }
        const terrace=r()<.53;
        for(let i=0;i<cols;i++){
            const q=x+(i+.5)*w/cols;
            for(let j=0;j<2;j++){
                const y=h+24+67*j;
                block(q-16,y-2,z-2,32,43,3,'#ffdcac');
                mural(q-16,y,z-2.27,32,39,6+Math.floor(r()*4));
                block(q-18,y+37,z-4.5,36,3.4,6,'#ffe0ab');
                block(q-16,y+40,z-3,32,2.6,3,'#9e563b');
                if(near){
                    block(q-19,y-5,z-5,38,3,6,finish===2?'#a56549':lime);
                    block(q-17,y-2,z-4,34,1.3,5,timber);
                    if(trim()<.64)boxOfFlowers(q,y+35,z-4.9,trim()>.7);
                    if(finish===3&&j===0){
                        const cloth=trim()>.5?'#b82f26':'#28484b';
                        for(let l=0;l<8;l++){
                            const start=q-17+4.25*l;
                            const color=l%2?'#fff5ba':cloth;
                            face([[start,y-2,z-4],[start+4.25,y-2,z-4],[start+4.25,y+7,z-20],[start,y+7,z-20]],color);
                            block(start,y+7,z-20,4.27,3,1,color);
                        }
                    }
                }
            }
        }
        for(const sign of [-1,1]){
            for(const i of [-1,1]){
                const a=sign*(w*.5+.24);
                const z0=d*.21*i-14;
                face([[a,h+23,z0],[a,h+23,z0+28],[a,h+60,z0+28],[a,h+60,z0]],'#ffffff',r()>.5?6:9);
                block(a-2.5,h+60,z0-2,5,3.1,32,lime);
            }
            const p=sign*(w*.5+.45),y=h-20;
            face([[p,y,-7],[p,y,7],[p,y+14,7],[p,y+14,-7]],'#543341');
            for(let l=0;l<=14;l+=3)block(p-1.6,y+l,-8,3.2,1.15,16,'#aa6549');
            block(p-2,y+14,-9,4,2,18,lime);
        }
        if(terrace||near&&finish===0){
            const x0=x+15,t=h+65;
            block(x0,t,z-18,w-30,4,18,'#854337');
            block(x0,t-1,z-19,w-30,1,16,lime);
            for(let j=0;j<3;j++)block(x0,t-17+7*j,z-19,w-30,1.51,1.5,dark);
            for(let a=x0;a<w/2-13;a+=6.7)block(a,t-17,z-19,1,17,1.3,dark);
            for(let a=x0+7;a<w/2-15;a+=31){
                block(a,t+4,z-15,4,6,15,timber);
                if(plant){
                    block(a-3,t-10,z-16,15,8,7,'#c45b38');
                    mural(a-12,t-28,z-17,33,23,11);
                }
            }
        }
        const chimney=near||r()<.68;
        if(chimney){
            const a=(r()-.5)*(w-48)-9,y=-17-r()*25,b=r()<.52;
            block(a,y,-18,18,53,15,'#fce5cc',3);
            block(a-2,y-3,-20,22,4,19,timber);
            block(a-2,y-4,-20,22,2,19,'#ffb366');
            if(b)for(let j of [1,11]){
                block(a+j,y-14,-16,6.1,12,7,'#984532');block(a+j-.8,y-15,-17,8,3,9,'#b56236');
                block(a+j,y-15.15,-16,6,1,7,dark);
            }else{
                for(let j of [0,14])block(a+j,y-12,-17,4,8,13,'#c77642');
                block(a-3,y-14,-21,24,3,19,'#ab4634');
            }
            for(let i=1;i<6;i++){
                const start=a+trim()*11;
                block(start,y+i*5,-18.14,4+3*trim(),1.77,.25,trim()>.5?'#b26845':'#ffe6a0');
            }
            block(a-1,y+4,-19,20,1.5,17,'#814539');
            // Clip the cast shadow to the same slope as the chimney foot.
            const slope=u=>-2.53+(h+4)*u/(-z+6),v=min(-z+3,41,20+(-x-a-15)*.64);
            const reach=min(-x+4-a-18,(v-18)*1.32);
            const p=(u,n)=>[a+reach*u+n,slope(mix(18,v,u)),-mix(18,v,u)];
            for(let i=0;i<7;i++){
                const q=i/7,b=(i+1)/7;
                face([p(q,0),p(q,18),p(b,18),p(b,0)],i%2?'#954239':'#a14439');
            }
        }
        if(w>159&&r()>.42){
            const a=x+18+23*r();
            block(a,6,z+8,26,h-1,39,lime,4);
            mural(a+6,11,z+7.86,14,16,6);
            block(a-4,2,z+5,34,5,43,timber);
            block(a-5,1.3,z+5,36,2,43,'#ea7447');
            block(a+4,26,z+6,18,2,4,lime);
            for(let l=0;l<6;l++)block(a-4+l*6,1,z+4,1.6,2,44,'#ffa453');
        }
    }
    const bell=[-977,62,1514];
    function tower(m){
        const c=.9135,s=.4068;
        const {block,face,mural}=brushes(m,(x,y,z)=>[bell[0]+x*c-z*s,bell[1]+y,bell[2]+s*x+c*z]);
        const sand='#ffdf9a';
        block(-60,0,-60,120,501,120,'#ffeaca',3);
        for(let y of [0,5,32,115,131,230]){
            block(-64,y,-64,128,5,128,timber);
            block(-66,y-2,-66,132,4,132,sand);
        }
        mural(-35,39,-60.35,70,70,13);
        for(let sign of [-1,1]){
            const a=sign*60.35;
            face([[a,39,-35],[a,39,35],[a,109,35],[a,109,-35]],'#ffffff',13);
            for(let i=0;i<5;i++){
                block(sign*54-6,13+51*i,-62,12,24,124,sand);
                block(sign*51-3,13+51*i,-64,6,24,4,'#e1a25e');
            }
            mural(sign*23-10,153,-60.5,20,47,6);
        }
        for(const x of [-53,-10,34])for(const z of [-53,34]){
            block(x,-81,z,19,80,19,sand,5);block(x-3,-64,z-3,25,5,25,sand);
            block(x-3,-18,z-3,25,9,25,timber);
            block(x-4,-14,z-4,27,13,27,sand);
        }
        for(const x of [-29,13]){
            block(x,-77,0,9,45,9,timber);block(x-5,-51,-7,19,19,21,'#8e5c34');
            block(x-9,-35,-10,27,5,28,'#b2823e');
        }
        block(-65,-86,-65,130,10,130,timber);
        block(-67,-88,-67,134,6,134,lime);
        for(let i=0;i<4;i++){
            const corners=[[-69,-69],[69,-69],[69,69],[-69,69]],a=corners[i],b=corners[(i+1)%4];
            face([[0,-156,0],[a[0],-88,a[1]],[b[0],-88,b[1]]],'#f6edd5',14,[[.5,0],[0,1],[1,1]]);
            face([[0,-156,0],[a[0],-88,a[1]],[a[0]+.043*(b[0]-a[0]),-88,a[1]+.043*(b[1]-a[1])]],'#e4ae53');
        }
        block(-7,-162,-7,14,9,14,'#deaa54');block(-1.75,-204,-1.75,3.5,49,3.5,dark);
        block(-25,-191,-1,50,2,2,dark);
        face([[-23,-197,-1],[-32,-190,-1],[-23,-185,-1]],dark);
        face([[9,-197,0],[24,-197,0],[19,-191,0],[10,-191,0]],'#ce542a');
    }
    function blockOfHouses(m){
        const r=rnd('west promenade');
        const {mural}=brushes(m,(x,y,z)=>[x,y,z]);
        for(const [z,elevation] of [[2420,.137],[1920,.151],[1490,.183],[1100,.224],[801,.308],[513,.415]]){
            let x=-z*.79-841;
            while(x<z*.79+210){
                const w=104+116*r(),d=76+81*r(),a=(r()-.53)*1.22;
                const span=w*cos(a)+abs(sin(a))*d;
                const q=x+span/2;
                const y=z*elevation+(r()-.46)*84+33*sin(.0057*q+.01*z);
                const depth=z+51*r();
                const gap=r()>.69;
                if(gap){
                    const h=89+97*r();
                    mural(x-67,y+111-h,depth,51,h,10);
                    mural(x-149,y+21,depth-22,164,126,12);
                    mural(x-66,y+44,depth-59,98,81,12);
                }
                if(z!==1490||abs(q-bell[0])>165)
                    house(m,r,q,y,depth,a,w,d,31+30*r(),z<1400);
                if(r()>.55)mural(q-w*.73,y+63,depth-d*.73,115,148,12);
                x+=span+(gap?55:11)+21*r();
            }
        }
        tower(m);
    }
    function skyline(g,t,u,shadow=false){
        const h=shadow?564:319-21*u;
        const cam=Perspective.camera(-8-691*(shadow?.73:u),shadow?-93:0,0,0,1192,h);
        const stage=Perspective.stage();
        stage.start(g,cam,atlas());stage.draw('houses',blockOfHouses);stage.finish(g);
        if(!shadow){
            const [x,y,k]=cam.project(bell[0],bell[1]-197,bell[2]);
            Harbour.gold(g,x,y,6*k*(1+sin(t*4.44)));
            const [a,b]=cam.project(bell[0]-36,bell[1]+73,bell[2]-71);
            glow(g,a,b,53,'#ffb84e81');
        }
    }
    return {skyline};
})();
