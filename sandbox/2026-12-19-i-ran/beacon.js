// The light over the bay. A vertical pan up the winding gear runs into
// a horizontal one along the gallery. The drawings have separate depths.
const Beacon=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,dab,scumble}=Gouache;
    const ink='#362131',coal='#192437',sun='#ffe993',patina='#387174';
    function ring(g,x,y,r,col,w,a=0,b=tau){
        g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke();
    }
    function rivet(g,x,y,r,turn=0){
        put(g,x,y,r/8,turn);
        E(g,1,1.9,8.4,8.2,ink);E(g,0,0,8.3,8.1,'#58302c');
        E(g,0,-.8,6.6,6.8,'#ce7634');D(g,'M-6 2Q-8 -8 3 -7L6 -3L1 -4Z',sun);
        L(g,'M-4 3L4 -3',ink,2.1);L(g,'M-3.5 4L3 -1','#fabe5d',1.18);g.restore();
    }
    // Brush skips in the copper wash. Keep them on the metal during a turn.
    function wear(g,key,x,y,w,h,n){
        const r=rnd(key);
        for(let i=0;i<n;i++){
            const a=x+w*r(),b=y+h*r(),k=r()**3;
            dab(g,a,b,.6+k*min(w*.066,18),.38+1.21*r(),['#ffef9f4d','#7d302b51','#42203532','#ffe6ab37'][i%4],-.34+r()*.45);
            if(i%11===0)dab(g,a+3,b-3,2+k*8,.51,'#fce4a48f',-.1);
        }
    }
    const pitch=7.7;
    // The backs and cut edges are drawn from the outline of each casting.
    // The spaces between the spokes go right through to the next layer.
    function casting(count){
        const radius=count*pitch,root=radius-10,step=tau/count;
        const arms=count===28?7:5,spoke=tau/arms,w=count===28?1:.75;
        const pt=(a,r)=>[r*cos(a),r*sin(a)];
        const point=(a,x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
        let edge='',openings='';
        const facets=[];
        for(let j=0;j<count;j++){
            const v=j*step,p=(t,d)=>pt(v+t*step,radius+d);
            const arr=[p(-.36,-10),p(-.27,-7),p(-.21,6),p(-.145,10),p(.145,10),p(.21,6),p(.27,-7),p(.36,-10)];
            edge+=(j?'L':'M')+arr[0]+`Q${p(-.28,-10)} ${arr[1]}L${arr[2]}Q${p(-.192,10)} ${arr[3]}
                L${arr[4]}Q${p(.191,10)} ${arr[5]}L${arr[6]}Q${p(.28,-10)} ${arr[7]}`;
            facets.push(arr);
        }
        edge+='Z';
        const rim=root-26,base=50*w;
        for(let i=0;i<arms;i++){
            const a=spoke*i;
            const p=(x,y)=>point(a,x,y*w),q=(x,y)=>point(a+spoke,x,-y*w);
            openings+=`M${p(base,16)}Q${p(base+13,10)} ${p(rim-24,12)}
                Q${p(rim,13)} ${p(rim-3,32)}A${rim} ${rim} 0 0 1 ${q(rim-3,32)}
                Q${q(rim,13)} ${q(rim-24,12)}Q${q(base+13,10)} ${q(base,16)}
                Q${pt(a+spoke*.5,42*w)} ${p(base,16)}Z`;
        }
        const outline=new Path2D(edge+openings);
        function face(c){
            const r=rnd('file marks '+count);
            c.save();c.clip(outline,'evenodd');
            B(c,-245,-245,490,490,'#d08135');
            ring(c,0,0,root-4,'#a24e27',13);
            ring(c,0,0,rim+10,'#ed9e3b',16);
            for(let i=0;i<count;i++){
                put(c,0,0,1,i*step);
                const x=radius;
                D(c,`M${x-13} -6l18 -5 5 5v9l-4 -1 -4 -6 -11 2Z`,i%5?'#ffcd6a':'#dda349');
                D(c,`M${x+9} 4l-3 6 -14 -2 -5 4 5 -8Z`,'#713131');
                L(c,`M${x-9} -8l12 -1 4 3`,sun,1.25);
                if(i%3===0)L(c,`M${x-1} -5l-3 8m6 -7l-4 6`,'#8e3b2b',.65);
                c.restore();
            }
            ring(c,0,0,rim+21,'#713726',1.5);ring(c,0,0,rim+22.6,sun,1.3);
            ring(c,0,0,rim+6,'#623633',4.3);ring(c,0,0,rim+3,'#ffec99',2.24);
            ring(c,0,0,rim+9,'#984128',.95);
            for(let i=0;i<arms;i++){
                put(c,0,0,1,i*spoke,1);
                const a=rim+1,h=base-11;
                D(c,`M${h} -12Q${h+11} -5 ${a-15} -7Q${a} -7 ${a} -19
                    L${a} 19Q${a-3} 6 ${a-17} 7Q${h+15} 5 ${h} 11Z`,'#944628','#73312a',1.25);
                D(c,`M${h} -13Q${h+23} -7 ${a-18} -9L${a-2} -13L${a-16} -6L${h} -5Z`,'#71312c');
                L(c,`M${h+5} 8Q${h+39} 6 ${a-13} 8L${a} 13`,'#ffe87f',1.7);
                L(c,`M${h+15} 2L${a-17} 2`,'#ec9042',1.5);
                rivet(c,rim+14,0,5.08,r()*PI);
                c.restore();
            }
            for(let i=0;i<count*3;i++){
                const v=tau*r(),d=rim+10+r()*11;
                ring(c,0,0,d,i%2?'#ffed97':'#954428',.34+r(),v,v+.014+r()*.12);
            }
            for(let i=0;i<18;i++){
                const a=r()*tau;
                put(c,...pt(a,rim+11),1,a);
                D(c,'M-1 -13L2 -4L-2 1L4 13L-3 6L-5 -2Z',i%3?'#71332468':'#397075a1');c.restore();
            }
            wear(c,'mill '+count,-231,-231,462,462,3400);
            c.restore();c.strokeStyle=ink;c.lineWidth=1.68;c.stroke(outline);
            scumble(c,1.18,1.1);
        }
        return {outline,facets,face,radius,w};
    }
    const wheels=[];
    function wheelArt(i){
        return wheels[i]??=casting(i?18:28);
    }
    function hub(g,w,spin){
        put(g,0,0,w);
        for(const [x,y,r,c] of [[0,0,49,ink],[-1,0,46,'#f8bc54'],[-2,1,43,'#a95428'],[-2,1,39,ink],[-4,3,37,patina],[-7,3,33,coal],[-13,5,32,ink],[-15,5,30,'#ce7a30'],[-16,5,26,'#843626']])
            E(g,x,y,r,r,c);
        ring(g,-14,5,28,'#ffe783',3.2,3.55,5.08);
        ring(g,-1,0,45,sun,3.1,-1.89,-.42);
        L(g,'M-20 -21L-9 -29M-9 -22L3 -27M-41 -8L-35 -13',sun,2);
        put(g,-20,7,1,spin);
        D(g,'M-21 -10L-2 -23L18 -13L20 9L2 22L-19 12Z','#f3ac4e',ink,2.1);
        D(g,'M-20 -10L-1 -21L15 -13L-10 -10L-18 7Z',sun);
        D(g,'M-16 13L4 9L18 2L19 9L2 21Z','#9a462c');
        E(g,0,0,11,11,ink);E(g,-1,0,8,8,'#2d555c');
        L(g,'M-7 5L4 2','#82aaa0',1.5);g.restore();g.restore();
    }
    function wheel(g,art,spin){
        const {outline,face,facets,w,radius}=art;
        const dx=23,dy=-9;
        // Behind the front rim, a dark extrusion and the filed tooth ends
        // supply the depth. The lit planes stay flat and change at the corners.
        put(g,dx,dy,1,spin);
        g.fillStyle=ink;g.fill(outline,'evenodd');g.strokeStyle=ink;g.lineWidth=2;g.stroke(outline);g.restore();
        for(let i=11;i>0;i--){
            put(g,dx*i/12,dy*i/12,1,spin);
            g.fillStyle=i>8?'#53303a':'#713933';g.fill(outline,'evenodd');g.restore();
        }
        for(const points of facets){
            const v=points.map(([x,y])=>[x*cos(spin)-y*sin(spin),x*sin(spin)+y*cos(spin)]);
            for(let i=0;i<7;i++){
                const [x,y]=v[i],[X,Y]=v[i+1];
                if((Y-y)*dx-(X-x)*dy<0)continue;
                const lit=X-x>.3,flat=i===3;
                D(g,`M${x} ${y}l${dx} ${dy}L${X+dx} ${Y+dy}L${X} ${Y}Z`,
                    lit?(flat?'#ffd477':'#dea04d'):(flat?'#b56031':'#743230'),ink,.91);
                if(flat){
                    L(g,`M${x+2} ${y}l${dx-3} ${dy+1}`,lit?'#fff5b0':'#b26b34',1.6);
                    const a=(x+X)*.5,b=(y+Y)*.5;
                    L(g,`M${a} ${b}l6 -2m6 -3l3 -1`,'#64332894',.83);
                }
            }
        }
        put(g,0,0,1,spin);
        plate('brass wheel '+facets.length,-232,-232,464,464,2.18,face).draw(g);
        g.clip(outline,'evenodd');g.rotate(-spin);
        const r=radius+14;
        D(g,`M${-r} ${-r}H${r}V${-.65*r}Q0 ${-r*.62} ${-r*.48} 5L${-r*.39} 0L${-r} ${r*.22}Z`,'#ffde695e');
        D(g,`M${-r} ${r}V${r*.52}Q0 ${.88*r} ${r} ${-r*.21}V${r}Z`,'#391e3f67');
        L(g,`M${-.94*r} ${-.32*r}L${-.38*r} ${-r}M${-.5*r} ${-r}L${-r} ${-.44*r}`,'#fff3a05c',6.5);
        g.restore();hub(g,w,spin);
    }
    // The edges of the enamel are blue in the shadow of the window frames.
    function pipe(g,d,w,green=false){
        L(g,d,ink,w+4);L(g,d,green?'#204051':'#84402d',w);
        put(g,-.14*w,0,1);L(g,d,green?patina:'#dc873a',w*.52);g.restore();
        put(g,-.31*w,0,1);L(g,d,green?'#9cc2ae':'#ffdc76',w*.091);g.restore();
    }
    function mounting(g){
        D(g,'M-259 -179H259L293 267L221 321H-211L-301 243Z','#174556',ink,3);
        D(g,'M-275 -190H277L279 104Q143 16 179 -67L114 -41Q-5 -161 -182 38L-277 41Z',coal);
        for(let i=0;i<14;i++){
            const x=-259+39*i;
            L(g,`M${x} -180l${x*.08} 406`,'#092836',7);
            L(g,`M${x+4} -155l${x*.08} 365`,'#64978b',1.8);
        }
        for(const y of [-23,115]){
            D(g,`M-292 ${y}Q-58 ${y+55} 292 ${y}v27Q21 ${y+91} -295 ${y+26}Z`,'#236268',ink,3);
            L(g,`M-278 ${y+5}Q-58 ${y+61} 290 ${y+5}`,'#84aea1',2);
        }
        for(const sign of [-1,1]){
            put(g,0,0,sign,0,1);
            pipe(g,'M146 316V62C146 3 182 -33 247 -35H322Q383 -36 383 -108V-124Q383 -154 349 -154H189',34);
            for(const x of [278,305,338]){
                D(g,`M${x} -177h12v46h-12Z`,'#b76729',ink,2.4);
                L(g,`M${x+2} -174h7v7`,sun,2);
            }
            pipe(g,'M326 334V144Q325 73 386 73Q458 74 459 11V-12Q459 -61 411 -61H378',18,true);
            D(g,'M365 -74h42v24h-42Z','#739178',ink,2.6);
            L(g,'M371 -71h29M372 -54h18',sun,2);
            pipe(g,'M116 296V233Q124 173 198 174H288Q323 174 334 84',13,true);
            for(const [x,y] of [[379,-107],[454,12],[322,152]]){
                D(g,`M${x-19} ${y}h45v14h-45Z`,'#a9622e',ink,2.6);
                L(g,`M${x-17} ${y+2}h23`,sun,2);rivet(g,x,y+7,4.7,.42);
            }
            D(g,'M139 -167V-68H67V-175Z','#4a3339',ink,3);
            for(let j=0;j<4;j++)B(g,78+j*17,-155,9,65,'#bf743a');
            D(g,'M298 -47L299 -15L316 -13L316 -51Z','#b5753a',ink,3);
            E(g,149,3,69,69,ink);E(g,149,3,63,64,patina);
            E(g,146,3,56,56,coal);E(g,146,3,39,39,'#a9572e');
            g.restore();
        }
        wear(g,'winding frame',-258,-165,523,385,2300);
        scumble(g,1.42,.97);
    }
    function drum(g){
        // Painted, slightly bowed corsets around the lens and its table.
        D(g,'M-411 -393Q-512 6 -418 349L408 373Q509 31 406 -390Z',
            R(g,-439,0,452,56,'#122c47','#376b70','#17374b','#34635d','#132736'),ink,5);
        for(let j=-13;j<=13;j++){
            const y=j*26;
            L(g,`M-422 ${y}Q0 ${y*1.14} 422 ${y}`,coal,12);
            L(g,`M-422 ${y-5}Q0 ${y*1.14-5} 422 ${y-5}`,j%3?'#498486':'#88a698',3.3);
        }
        for(const sign of [-1,1]){
            put(g,0,0,sign,0,1);
            pipe(g,'M411 -397Q447 -172 435 131L415 379',34);
            pipe(g,'M377 -376Q405 -160 388 326',14,true);
            for(const y of [-323,-299,264,298]){
                D(g,`M393 ${y}l61 -5 1 17 -63 6Z`,'#b56329',ink,3.8);
                L(g,`M394 ${y+2}l58 -5`,sun,3.6);rivet(g,423,y+8,6,.47);
            }
            g.restore();
        }
        for(const sign of [-1,1]){
            put(g,0,0,1,0,sign);
            D(g,'M-501 369C-461 288 443 280 503 361C433 466 -359 500 -501 369Z',
                R(g,27,321,7,456,'#64303a','#a5552e','#da8536'),ink,4.5);
            D(g,'M-471 378C-319 350 -228 361 106 380L294 371Q210 403 119 407L171 398L-179 412Z','#53273797');
            L(g,'M-468 362Q-425 388 -298 391M-281 397L-253 398M164 397Q325 400 419 377','#f4ac52',3.3);
            L(g,'M-411 384Q-287 423 -27 414M267 419L313 414','#ffd565',3.1);
            D(g,'M-501 369Q-478 399 -398 411Q-53 482 371 414Q478 398 503 361L504 416Q435 489 32 496Q-401 489 -505 422Z',
                R(g,-493,346,501,390,'#653833','#c77336','#e9a23c','#a55629','#78402e'),ink,4);
            D(g,'M-461 396Q-258 467 252 434L93 469L123 458L-57 465L-31 458Q-251 464 -461 396Z','#ffcb5c');
            L(g,'M-505 385Q-381 446 0 450Q427 443 502 376',ink,5);
            L(g,'M-488 415Q-205 519 313 460','#632f2d',10);
            L(g,'M-481 421Q-151 535 403 445','#ffd76b',4);
            L(g,'M-497 382Q-412 421 -317 422M-341 424Q-254 442 -115 438M-64 443H84M118 438L191 434',sun,6);
            for(let j=-7;j<=7;j++){
                const v=j*.2;rivet(g,489*sin(v),402+67*cos(v),9.2,v*2);
            }
            g.restore();
        }
        wear(g,'pedestal',-391,-383,782,778,5200);
        scumble(g,1.6,.89);
    }
    function prism(g){
        const r=rnd('a winter lens');
        E(g,0,0,390,390,ink);E(g,0,0,386,386,'#98492b');
        ring(g,0,0,375,'#db8733',17);ring(g,0,0,384,'#efaa43',4);
        ring(g,0,0,357,ink,15);ring(g,0,0,354,'#f8aa45',3);
        ring(g,0,0,364,'#ffec92',6,3.34,5.62);ring(g,0,0,386,sun,3,-.25,1.59);
        for(let j=0;j<24;j++){
            const v=j*PI/12;rivet(g,375*cos(v),375*sin(v),6.8,v);
        }
        // Each curved band holds the gold of the burner on one lip
        // and the blue of the bay on its opposite edge.
        E(g,0,0,349,349,Gouache.halo(g,17,-20,377,'#fff5b2','#f1ae4a','#cf722e','#468586','#0c3447'));
        for(let i=0;i<10;i++){
            const d=76+27*i;
            ring(g,0,0,d,'#422338',4.6);
            ring(g,2,6,d+10,R(g,-d,-d,d,d,'#144663','#4a999a','#eec158','#c2632b','#423140'),15);
            ring(g,-3,-5,d+7,'#ffda79',6.2,2.38,5.49);
            ring(g,-2,-4,d+6,'#ffffc2',2.4,3.46,4.62);
            ring(g,0,-1,d+18,'#73342c',1.8);
            ring(g,0,-5,d+19,'#ffb142',5.9,-1.34,.85);
            ring(g,-4,4,d+8,'#a9eece',4.9,.61,2.36);
            for(let j=0;j<43;j++){
                const a=tau*r();
                ring(g,1,2,d+r()*21,j%3?'#241d364e':'#ffeda480',.41+r()*1.8,a,a+.13*r());
            }
        }
        E(g,0,0,77,77,'#fffad1');ring(g,-4,1,77,'#f1bc64',6,.18,2.64);
        g.save();g.beginPath();g.arc(0,0,350,0,tau);g.clip();
        D(g,'M-368 -10L-89 -328L-86 -309L-13 -376L46 -376L-363 118Z M-313 101L28 -275L-47 -172L-344 178Z M-41 391L354 -12L368 44L14 397Z','#fff6b342');
        L(g,'M-306 52L-61 -254M-34 -278L-16 -297M43 328L217 147M227 137L281 81','#fffaaf82',4);
        wear(g,'glass salts',-357,-357,712,712,5137);
        g.restore();scumble(g,1.52,1);
    }
    function upright(g,x,y,k){
        put(g,x,y,k);
        plate('sea green post',-66,-990,132,2030,1.33,c=>{
            D(c,'M-28 -980L29 -980L31 1017L-29 1022Z','#193144',ink,4);
            B(c,-19,-978,17,1989,patina);
            L(c,'M-17 -977Q-22 -127 -15 1018M11 -971Q16 101 14 1000','#849e81',2.3);
            B(c,18,-976,6,1974,'#102233');
            for(const b of [-586,-421,103,333,624]){
                D(c,`M-37 ${b}q31 -5 72 0l2 31q-53 6 -73 0Z`,'#864827',ink,3);
                B(c,-32,b+4,64,8,'#d5943a');L(c,`M-32 ${b+3}h42`,sun,2.8);
                rivet(c,-6,b+19,7,.14);
            }
            wear(c,'peeling paint',-26,-979,50,1940,1802);scumble(c,1.69,1);
        }).draw(g);
        g.restore();
    }
    // Do the rise first, then follow the glance. Hold the oblique angle.
    // The gears turn in one plane. The second centre is just one pitch
    // radius from the contact on the other side of the common tangent.
    function track(n){
        const rise=s(1,63,n),pan=s(43,126,n),read=s(78,108,n),follow=s(77,154,n);
        const t=n/24,spin=.56*t-.68,gleam=s(11,54,n)*(1-s(54,85,n));
        const hubX=497+92*rise-1410*pan,hubY=470+916*rise;
        const lampX=910-54*rise-1130*pan,lampY=-273+686*rise;
        const x=2248-1140*pan-42*read,y=-201+601*rise-26*read;
        const roll=-.66+.0121*n;
        const distance=46*pitch,mate=(PI-28*spin)/18;
        return {rise,pan,read,follow,gleam,spin,mate,distance,hubX,hubY,lampX,lampY,x,y,roll};
    }
    function gallery(g,r,t){
        const {rise,pan}=r;
        const h=161+191*rise;
        Dusk.horizon(g,t,h,157*pan,647,1,.21+.37*pan);
        // The distant rail runs behind both the lantern and its keeper.
        put(g,-554*pan,136+472*rise,1);
        plate('lantern walk',-6,-171,2190,1010,1.08,c=>{
            for(let i=0;i<38;i++){
                const x=i*58,y=54+.000066*(x-1200)**2;
                B(c,x,y,8,388,'#233047');B(c,x+1,y,1.5,388,'#608583');
                if(i%4===0){
                    B(c,x-4,y,17,388,coal);E(c,x+5,y,13,16,ink);E(c,x+3,y-5,8,8,'#b07935');
                }
            }
            for(const a of [0,64,178,352]){
                const line=`M0 ${149+a}Q1200 ${-42+a} 2212 ${122+a}`;
                L(c,line,coal,a?11:27);L(c,line,a?patina:'#ac682f',a?3.8:15);
            }
            L(c,'M0 141Q1200 -50 2212 114',sun,3.8);
            D(c,'M-12 533Q1200 327 2212 500V894H-12Z',
                R(c,0,476,92,816,'#263448','#365354','#855139'),coal,8);
            for(let x=-189;x<2700;x+=102){
                const y=441+.000064*(x-1200)**2;
                L(c,`M${x} ${y}l${(x-1200)*.36} 475`,ink,3);
            }
            wear(c,'oak',0,520,2180,311,7808);scumble(c,1.7,.91);
        }).draw(g);g.restore();
        for(const x of [-47,226,501,840,1200,1467,2131,2390])
            upright(g,x-718*pan,-17+448*rise,.65);
    }
    // The spindle and two flared bearings pass down through the table
    // into the winding train. Their upper rim stays under the glass.
    function bearing(g){
        D(g,'M-410 376L414 379L402 525Q316 545 307 643L313 1140H-320L-312 667Q-316 578 -411 525Z',
            R(g,-318,0,307,0,'#1b2b45','#1b5058','#285c5e','#15374b','#172636'),ink,5);
        for(let i=0;i<17;i++){
            const t=i*.18-1.44,x=296*sin(t),w=12*cos(t),y=583+46*cos(t);
            D(g,`M${x-w} ${y}q${w} -25 ${2*w} 0v306h${-2*w}Z`,'#14283d',ink,1.8);
            L(g,`M${x-w} ${y+301}V${y+4}`,'#6a9586',3);
        }
        for(const [y,w,h] of [[470,407,50],[540,356,32],[608,326,20],[765,335,41],[925,381,74]]){
            D(g,`M${-w} ${y}Q0 ${y+92} ${w} ${y}v${h}Q43 ${y+109+h} ${-w} ${y+h}Z`,
                R(g,-w,0,w,0,'#693133','#db873a','#ffbb51','#c77934','#512634'),ink,5);
            L(g,`M${-w} ${y+4}Q-30 ${y+102} ${w-3} ${y+5}`,sun,4);
            for(let j=0;j<21;j++){
                const v=(j-10)*.145;
                rivet(g,(w-5)*sin(v),y+h*.61+48*cos(v)**2,5.5,v);
            }
        }
        D(g,'M-414 449Q0 553 413 436V520Q174 599 -94 595L-62 580L-368 549Z','#1d1b3d77');
        wear(g,'bearing',-309,465,618,666,4892);scumble(g,1.68,.94);
    }
    function light(g,r){
        const {lampX:X,lampY:Y,roll,gleam}=r;
        put(g,X,Y,1);
        plate('flared bearing',-424,359,848,810,1.32,bearing).draw(g);
        plate('lantern drums',-542,-519,1084,1038,1.33,drum).draw(g);
        const x=183*sin(roll),scale=.987-.49*(1-cos(1.49*roll));
        put(g,x,0,scale,0,1);
        E(g,18,376,255,36,'#46213489');
        for(const sign of [-1,1]){
            put(g,0,0,sign,0,1);
            D(g,'M99 313H182Q183 371 252 378L241 396H102Z','#844026',ink,3.8);
            D(g,'M116 352L184 376L222 383L211 387L119 381Z','#ec9e44');
            L(g,'M109 390H233',sun,3);rivet(g,188,369,8.5,.4);g.restore();
        }
        g.restore();
        put(g,x,-2,scale,0,1);g.transform(1,.059*sin(roll),0,1,0,0);
        // A return on the brass lip as the face turns past the beam.
        for(let i=4;i>0;i--)E(g,-i*14*sin(roll),3,394,394,i===4?ink:i%2?'#b2632d':'#743b32');
        plate('bullseye and prisms',-409,-409,818,818,1.45,prism).draw(g);
        g.save();g.beginPath();g.arc(0,0,350,0,tau);g.clip();
        const drift=781*sin(roll);
        D(g,`M${drift-381} 369l618 -745h138l-468 558 11 -3 -181 201Z
            M${drift-168} 371l551 -718h33l-536 713Z`,'#fffad342');
        g.globalCompositeOperation='screen';
        glow(g,18*sin(roll),0,178+312*gleam,'#ffb93d');
        glow(g,0,0,119+171*gleam,'#fff7a4');g.restore();
        g.restore();g.restore();
        alpha(g,gleam,()=>{
            g.globalCompositeOperation='screen';
            const a=X+x,b=Y-2;
            glow(g,a,b,762,'#ff9220ab');
            glow(g,a,b,363,'#ffcc6d');
            put(g,a,b,1,-.28+roll*.48,.86);
            D(g,'M-1192 -246L-139 -18L-101 -3L-1086 -88Z M-51 9L1220 -99L1077 120Z','#ffe88652');
            D(g,'M-1330 -42L-19 0L1182 14L827 28L-149 4L-1226 -22Z','#fffcbb81');
            g.restore();
            Harbour.gold(g,a,b,46+119*gleam,.82);
        });
    }
    function gears(g,r){
        if(r.hubY>1374)return;
        const d=r.distance;
        put(g,r.hubX,r.hubY,1.74);
        g.transform(.846,.156,0,1,0,0);
        put(g,d*.5,-6,1);
        plate('green cast iron',-515,-197,1030,539,1.92,mounting).draw(g);g.restore();
        wheel(g,wheelArt(0),r.spin);
        g.translate(d,0);
        wheel(g,wheelArt(1),r.mate);
        g.restore();
    }
    function galleryShot(g,local,progress,f){
        const n=f-1957,t=n/24,r=track(n),{follow,rise,pan,read,x,y}=r;
        gallery(g,r,t);light(g,r);gears(g,r);
        alpha(g,1-s(28,48,n),()=>{
            const a=.56*t-1.42;
            const x=r.hubX+293*cos(a),y=r.hubY+54*cos(a)+347*sin(a);
            glow(g,x,y,227,'#ffb4384b');
            Harbour.gold(g,x,y,1+22*sin(PI*s(1,21,n))**3);
        });
        const see=s(91,106,n),lift=s(108,136,n),lower=s(85,101,n)-lift;
        const k=1.99+.22*read;
        if(x-195*k<1600){
            Keeper(g,x+21*lower,y+16*lower-12*lift,k,t+2.55,.09+.27*follow,.86-1.78*see+.17*lift,
                -.067-.07*lower+.23*lift,Harbour.blink(t,3.54),-.23+.64*lift,.31-.81*see,
                .075+.49*see-.48*lift,{slope:-.055+.064*lift,eyes:4.85*lower-.77*lift,sun:s(65,121,n)});
        }
        // The moving foreground is confined to the edge of the gallery.
        upright(g,1548-1276*pan,59+807*rise,1.55);
        upright(g,38-1298*pan,112+801*rise,1.21);
        const pass=s(71,143,n);
        const px=2220-2688*pass,py=662+49*sin(PI*pass)-377*s(.53,.98,pass);
        if(n>71)Mail.letter(g,t,px,py,.98+.21*sin(PI*pass),.17+.24*sin(t*4.2));
        const streak=s(67,96,n)*(1-s(100,132,n));
        B(g,0,0,1600,900,R(g,0,60,1594,652,'#dd843212','#9e51450b','#34234838'));
        glow(g,550-476*pan,41+369*rise,744,'#ff8b301c');
        alpha(g,read,()=>{
            glow(g,231,369,678,'#ff912672');
            glow(g,x-224,y-111,334,'#ffbc5144');
            glow(g,x+410,y-170,543,'#398acc2c');
        });
        alpha(g,streak*.56,()=>{
            g.globalCompositeOperation='screen';
            const x0=41+33*(n-58);
            glow(g,x0,347,431,'#ff9b4061');
            E(g,x0,394,521,.84,'#ffcb7021');
            Harbour.gold(g,x-10*k,y+160*k,26*streak);
        });
        Dusk.flecks(g,t,53);
    }
    return {optics:galleryShot,balcony:galleryShot,track};
})();
