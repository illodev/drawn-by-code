// The carrier and its symbionts. The eye is drawn once at two scales.
const Carrier = (() => {
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm,dab,scumble} = Gouache;
    const ink='#13353f',rim='#0e2d3d';
    function iris(g) {
        spot(g,0,0,177,177,rim);
        spot(g,0,0,168,168,ramp(g,0,-161,0,160,'#152633','#804120','#e89121','#ffde64'));
        const r=rnd('iris');
        for(let i=0;i<326;i++){
            const a=tau*r(),u=75+42*r(),v=min(165,u+r()*90);
            put(g,0,0,1,a);
            draw(g,`M${u} 0 l${(v-u)*.7} ${3+r()*3} L${v} -1 L${u+8} -2Z`,
                r()>.52?'#ffe17447':'#38162c3a');
            g.restore();
        }
        spot(g,0,-24,119,124,halo(g,0,27,118,'#542c25','#c76a1b','#ffdf6588'));
        spot(g,0,-20,102,116,'#151826');
        spot(g,0,-19,94,105,'#111a28');
        for(let i=0;i<146;i++) {
            const a=r()*PI,v=105+r()*50;
            spot(g,v*cos(a),v*sin(a),1+r()*2,1+r()*4,'#fffaae83',a);
        }
        // Reflected river of clouds, with a second cool bounce along the lower lid.
        draw(g,'M-165 -16 Q-171 -86 -102 -128 Q27 -221 125 -92 Q163 -43 162 -3 Q52 32 -75 -9 Q-117 -19 -165 -16',
            ramp(g,0,-124,0,-2,'#192239','#367ca8','#9cd8dc5b'));
        draw(g,'M-156 -20 Q-127 -39 -109 -32 Q-87 -68 -53 -43 Q-38 -45 -26 -30 Q11 -24 43 -28 Q59 -54 83 -44 Q103 -95 134 -80 Q158 -44 160 -19 Q113 1 69 -5 Q-55 -22 -156 -20','#c9eee97a');
        for(let i=0;i<80;i++) {
            const x=r()*300-150, y=-11+8*sin(x*.023)+r()*11;
            dab(g,x,y,r()*11,.75+r()*2,r()>.36?'#bee6f135':'#1c516062',.07);
        }
        draw(g,'M-140 -12 Q-105 -18 -67 -5 L-84 -4 Q-25 8 38 1 Q-29 17 -96 -1Z','#fff2c738');
        for(let i=0;i<42;i++){
            const x=r()*286-143,y=18-36*(x/155)**2-7*r();
            dab(g,x,y,.6+r()*3,.4+r()*1.23,'#f3d17068',-.21);
        }
        stroke(g,'M-81 127 Q-20 174 59 138','#fff2ab',6);
        draw(g,'M-96 106 Q-54 127 -34 118 Q12 113 29 99 Q-37 136 -96 106','#ffda5478');
    }
    function eye(g,x,y,k,open,gaze,t) {
        put(g,x,y,k,-.066);
        const a=open;
        const lid=`M-299 26 C-221 ${57-232*a} 46 ${85-373*a} 224 ${47-130*a} Q259 ${45-95*a} 284 16`;
        const under=`C190 ${69+182*a} -103 ${116+156*a} -299 26`;
        const d=lid+' '+under+'Z';
        draw(g,'M-357 -4 Q-218 -180 -38 -183 Q197 -201 323 -15 C205 140 -126 204 -357 -4',halo(g,0,45,303,'#18445b','#14354750','#15505d00'));
        draw(g,'M-350 75 Q-97 263 134 181 Q-90 288 -350 75 M-267 -82 Q-112 -228 111 -196 Q-83 -204 -267 -82','#1c4656b8');
        draw(g,'M-234 172 Q-90 240 47 211 Q-96 249 -234 172','#71b9ad');
        if(a>.003) {
            g.save();g.clip(new Path2D(d));
            box(g,-304,-258,608,518,ramp(g,0,-151,30,166,'#101928','#332631','#a97136','#f6bd5d'));
            put(g,gaze,-17-9*sin(t*1.7),1.04);
            plate('iris',-182,-182,364,364,1.66,iris).draw(g);
            g.restore();
            box(g,-305,-265,610,530,ramp(g,0,60-a*244,0,34,'#0d1728e9','#10112300'));
            spot(g,86,-66,41,33,'#ffffeee9',-.28);
            spot(g,139,-24,11,11,'#fffae8');
            spot(g,-111,69,15,12,'#ffeba4a8');
            glow(g,92,-77,73,'#fff1c054');
            // A second reflection tracks the seed moving up past the iris.
            const sheen=s(9.9,10.64,t)*(1-s(11.4,12.15,t));
            alpha(g,sheen,()=>{
                const px=30+29*sin(2.15*t)+99*s(11.21,12.11,t);
                const py=-17+27*sin(1.4*t-.88)-94*s(11.19,12.12,t);
                glow(g,px,py,46,'#ffb22dac');
                spot(g,px,py,4.4,6.9,'#ffdc6b',-.4);
                spot(g,px+1,py-2,2.4,2.6,'#fffbe2');
                for(let i=0;i<17;i++)stroke(g,`M${px} ${py-6} Q${px-5} ${py-24} ${px-15+sin(2.39*i)*14} ${py-29+cos(2.39*i)*6}`,'#ffedb07b',.82);
            });
            g.restore();
        }
        stroke(g,'M284 16 '+under,'#102f39',12);
        stroke(g,lid,'#102c35',21);
        stroke(g,lid,'#122333',9);
        stroke(g,lid,'#142433',13);
        draw(g,'M-355 0 Q-314 23 -286 14 L-291 36Z',ink);
        stroke(g,`M-298 -4 Q-68 ${47-376*a} 194 ${11-132*a}`,'#2d6366',4);
        stroke(g,`M-117 ${126+65*a} Q-7 ${172+100*a} 179 ${100+34*a}`,'#2a6063',3);
        for(let i=0;i<5;i++){
            spot(g,283+i*37,-64-i*20,13-i*1.9,6.8-i*.8,'#94d1b3',-.38);
        }
        g.restore();
    }

    // The thin coat of paint nearest the eye stays on the whale in every view.
    function cheek(g) {
        const r=rnd(813);
        for(let i=0;i<19500;i++) {
            const x=970+328*r(),y=352+151*r(),e=1-((x-1134)/163)**2-((y-427)/74)**2;
            if(e<=0)continue;
            const n=fbm(.033*x,.085*y+x*.032);
            g.globalAlpha=e*(.41+.55*r());
            const c=n>.36?'#97e0cf60':n<-.19?'#14375769':n>.13?'#50b7bf42':'#16416040';
            dab(g,x,y,.3+r()**3*5,.25+r()*.91,c,-.4+.12*sin(x*.02)+r()*.24);
        }
        g.globalAlpha=1;
        scumble(g,2.1);
    }
    const deep='#1d3947';

    function rearGrove(g) {
        const r=rnd(637);
        for(let i=0;i<34;i++){
            const x=499+r()*145;
            Valley.distantTree(g,x,Ridge.Y(x)+12,18+r()*74,421+i);
        }
    }
    function grove(g) {
        const r=rnd(637);
        const top=Ridge.Y;
        const shaded=['#132f3d','#13403e','#1a5b44','#317442','#63953e','#92ac4f'];
        // Reserve the distant plants' sequence in this layer too.
        for(let i=0;i<68;i++)r();
        for(let j=0;j<68;j++) {
            const x=483+r()*706,h=(1-s(627,700,x)+s(808,898,x)*(1-s(1014,1114,x)));
            Valley.foliage(g,x,top(x)+5-h*12,19+r()*29,7+r()*8+(26-12*exp(-((x-936)**2)/2720))*h,720+j,j%3===0?Valley.herbs:shaded,.78);
        }
        for(let i=0;i<87;i++){
            const x=482+i*8.34,y=top(x)+19,h=12+r()*21;
            put(g,x,y,h/25);
            draw(g,'M-15 -4 L-5 -14 L13 -5 L18 9 L8 24 L-12 21 L-20 8Z','#283e42');
            draw(g,'M-11 0 L6 -9 L16 4 L10 12 L-3 15Z','#485347');
            draw(g,'M-9 -3 L14 -9 L5 3 L-8 9Z','#8d8961');
            g.restore();
        }
        for(let i=0;i<76;i++) {
            const x=484+9.4*i;
            Valley.foliage(g,x,top(x)+17,16+r()*9,9+r()*12,330+i,i%4?Valley.herbs:shaded,.78);
        }
        scumble(g,2.9,1.04);
    }

    // The paint is a continuous field. The moving contour from the stock into
    // the belly clips this field, so the two parts cannot open up at the join.
    function torso(g) {
        const {width:w,height:h}=g.canvas,buf=g.createImageData(w,h),p=buf.data;
        const k=w/1052;
        for(let j=0,q=0;j<h;j++) for(let i=0;i<w;i++,q+=4){
            const x=372+i/k,y=248+j/k;
            const a=x*.022,b=y*.081+x*.027;
            const f=fbm(a,b),r=noise(x*.177,y*.31+x*.122),n=fbm(.009*x,.025*y);
            const c=fbm(x*.014+57,y*.096+x*.041+1.4*n);
            const t=clamp(.36+.001*(x-937)+(433-y)*.003+f*.23+r*.063+n*.32);
            const m=clamp(.27*s(.15,.43,c)+.38*s(.35,.39,c)+.36*s(.49,.53,c));
            const caustic=m*s(293,390,y)*(1-s(402,479,y))*s(640,1254,x);
            const sun=clamp(s(1104,1368,x)*(1-s(327,409,y+14*f))+.18*s(.25,.33,f));
            p[q]=17+36*t+39*t**3+147*caustic+sun*75+4*r;
            p[q+1]=65+68*t+32*t**3+122*caustic+sun*54+7*r;
            p[q+2]=87+63*t+15*t**3+59*caustic+sun*14+8*r;
            p[q+3]=255;
        }
        g.save();g.resetTransform();g.putImageData(buf,0,0);g.restore();
        const r=rnd(381);
        // Canopy shadows and irregular, almost dry highlights on the forehead.
        for(let i=0;i<1800;i++){
            const x=460+723*r(),a=r()*47;
            const y=315+.00054*(x-932)**2+11*sin(x*.01)+a;
            dab(g,x,y,3+r()*21,2+r()*6,a>33?'#17324824':'#10303c72',-.47);
        }
        for(let i=0;i<420;i++){
            const x=1163+r()*233,y=323+(x-1210)**2*.002+43*r();
            dab(g,x,y,2+r()**3*16,1+r()*3,r()>.36?'#feeaa658':'#e6e9a324',-.43+(x-1170)*.003);
        }
        draw(g,'M1214 319 Q1336 323 1391 410 Q1333 343 1270 344 L1292 345Z','#fff2ab9b');
        const b=draw(g,'M372 437 C637 453 811 510 1059 516 Q1236 526 1376 452 L1465 518 L1267 696 L401 691Z',
            ramp(g,1100,512,1100,638,'#ffeaba','#f4d5a5','#c8b7ac','#f6dab7'),'#243847',1.64);
        g.save();g.clip(b);
        draw(g,'M372 429 C683 458 794 532 1082 528 Q1066 537 1006 538 Q1137 582 1274 513 Q1184 605 938 615 L428 559Z','#4763764e');
        for(let i=0;i<8000;i++) {
            const x=381+r()*1006,y=445+r()*189,z=fbm(.019*x,y*.053+x*.007);
            const ink=z>.32?'#ffe9b84e':z<-.24?'#684f4924':'#98886d0f';
            dab(g,x,y,2+r()**4*21,.6+r()*3.2,ink,-.58+r()*.29);
        }
        for(let i=0;i<9;i++){
            const a=i/8,x=1361-233*a,y=480+53*a+14*sin(PI*a);
            const h=46+58*a;
            const d=`M${x} ${y} C${x-h*.81} ${y+h*.99} ${x-h*1.65} ${y+h*1.23} ${x-h*2.7} ${y+h*1.29}`;
            stroke(g,d,'#856959',1.24);
            put(g,1,1);
            stroke(g,d,'#fff6d2',1.21);g.restore();
        }
        draw(g,'M374 428 Q669 446 971 522 Q751 495 613 475 L649 489 L379 452Z','#f3be6c');
        draw(g,'M1102 519 Q1308 510 1379 443 L1373 463 Q1244 524 1102 519','#f2af51');
        g.restore();
        draw(g,'M1008 493 Q1089 502 1155 482 Q1070 513 1008 493','#122e3e7e');
        draw(g,'M1149 514 Q1283 509 1376 448 L1374 456 Q1266 517 1149 514','#233746');
        for(let j=0;j<158;j++){
            const x=478+r()*853,y=441+18*sin(x*.02)+14*cos(x*.011)+(r()-.5)*18;
            if(x>1101&&x<1214 || x>560&&x<815)continue;
            const radius=.68+r()**3.8*4.68;
            spot(g,x,y,radius*1.18,radius,r()>.61?'#a1dac3':'#f3d880',-.37);
            dab(g,x+.5,y-radius*.53,radius*.7,radius*.34,'#fff7cd',-.64);
        }
        scumble(g,1.52,.62);
    }
    function hull(g,t) {
        const a=t*1.305+1.93+.114*sin(t*.71),b=sin(a),z=cos(a-.31);
        const y=427+71*b,x=273+21*b*b;
        const d=new Path2D(`M${x} ${y-15} C353 ${y-19+z*22} 407 ${406+18*abs(b)+14*z} 494 395 C607 386 700 328 794 325 C883 317 952 298 1001 304
            C1161 314 1304 302 1382 396 Q1406 428 1371 454 Q1385 462 1369 485
            C1281 602 1087 658 916 614 C783 583 679 523 509 483 C407 ${461+11*abs(b)+17*z} 353 ${y+21+z*22} ${x} ${y+21}Z`);
        g.save();g.clip(d);
        box(g,185,304,1260,354,ramp(g,291,y-22,279,y+54,'#216378','#16455b','#0e354c'));
        draw(g,`M${x} ${y+4} C353 ${y+4+22*z} 415 ${442+12*z} 543 458 V589 H212Z`,'#d7c6a9');
        draw(g,`M${x} ${y+4} C353 ${y+4+22*z} 415 ${442+12*z} 543 458 L546 465 C415 ${453+13*z} 353 ${y+14+22*z} ${x} ${y+13}`,'#ecba6c');
        plate('whale',372,248,1052,418,1.95,c=>{
            torso(c);
            c.globalCompositeOperation='destination-in';
            box(c,372,248,1052,418,ramp(c,380,0,507,0,'#00000000','#000000'));
        }).draw(g);
        g.restore();stroke(g,d,deep,1.57);
        put(g,x,y,1,.29*z-.18*b);
        const caudal=draw(g,`M17 -12 C-25 -27 -36 ${-119-26*z} -141 ${-138-27*z}
            C-117 ${-103-27*z} -144 -65 -61 -5 C-142 -5 -171 ${54+35*z} -212 ${84+34*z}
            C-158 ${57+34*z} -93 ${99+32*z} 20 18 Q2 9 17 -12`,
            ramp(g,-90,-117,-38,75,'#297180','#1c5673','#123750'),deep,1.48);
        g.save();g.clip(caudal);
        draw(g,`M-136 ${-132-27*z} Q-91 ${-58-26*z} -51 -22 Q-88 ${-44-31*z} -136 ${-132-27*z} M-209 ${82+34*z} Q-115 35 -63 24 Q-132 31 -209 ${82+34*z}`,'#8cae95');
        const r=rnd(9382);
        for(let i=0;i<245;i++){
            const u=r()*212,v=r()*231-143;
            dab(g,-u,v,r()**3*17,1+r()*2,r()>.47?'#8cc6b439':'#0a1a3935',v<0?.91:-.36);
        }
        for(let i=0;i<6;i++)stroke(g,`M-4 9 Q-66 ${22+i*6} ${-132-i*9} ${46+i*3+29*z}`,'#8dc6c158',.81);
        g.restore();g.restore();
    }
    function wing(g,t,back) {
        const p=1.38*t-(back?.76:.22),beat=sin(p),lift=cos(p-.65);
        put(g,back?997:904,back?553:518,back?.82:1,.25+.36*beat);
        const end=-311+22*lift,Y=112-66*lift;
        const d=draw(g,`M14 30 C-54 116 ${end+86} ${Y+22} ${end} ${Y+15}
            C${end+88} ${Y-22} -156 ${Y-56} -117 -4 C-56 -72 22 -52 24 6 Q23 19 14 30`,
            back?'#17425a':ramp(g,-53,-20,-107,131,'#1b6472','#175167','#203956'),deep,1.55);
        if(!back) {
            g.save();g.clip(d);
            draw(g,`M2 42 C-92 85 ${end+87} ${Y+6} ${end} ${Y+15} l-3 40 L-31 172 L55 28Z`,'#eabf77');
            draw(g,`M-23 -10 Q-78 -29 -174 ${Y-26} Q-105 19 -38 15 L-49 10 Q-28 1 -12 12Z`,'#4f9992');
            const r=rnd(617);
            for(let j=0;j<385;j++){
                const v=r(),u=v*309,h=Y*v+74*r()-45;
                const c=h<Y*v-15?'#76c9b236':'#10274438';
                dab(g,-u,h,1+r()**2*15,.6+r()*2.2,c,-Y*.003);
            }
            for(let i=0;i<8;i++) stroke(g,`M${-66-i*8} ${19+i*4} Q-139 ${Y-46+i*3} ${end+i*9} ${Y+i*2}`,'#8cb3a666',1.2);
            for(let i=0;i<19;i++) spot(g,-34-i*9,13+i*(Y-45)/20+7*sin(i*7),1+i%3,1+i%2,i%3?'#94cbb9':'#f9d56d',-.55);
            g.restore();
        }
        g.restore();
    }

    function barbels(g,t) {
        // Fine barbels trail through the slipstream and cross at different depths.
        for(let j=0;j<4;j++) {
            const y=504+j*4,l=445+j*65;
            const p=new Path2D();
            for(let i=0;i<=80;i++) {
                const v=i/80;
                const f=v*(.75+.25*v);
                p.lineTo(1290-l*f,y+sin(v*PI*.96)*(188+j*28)+33*v*sin(t*1.72-j*.54-7*v));
            }
            stroke(g,p,'#60483f',j===0?4.7:2.86);
            stroke(g,p,j===1?'#e4ae53':'#fff3bc',j===0?3.5:1.86);
        }
    }
    function whale(g,t,zoom,cx,open,gaze) {
        wing(g,t,true);
        hull(g,t);
        plate('cheek',962,348,344,162,5.75,cheek).draw(g);
        eye(g,1165,432,.134,open,gaze,t);
        barbels(g,t);
        wing(g,t,false);
        plate('rearGrove',398,132,330,325,2.33,rearGrove).draw(g);
        Sakura.canopy(g,t,zoom);
        plate('garden',366,178,940,316,3.55,grove).draw(g);
        Sakura.leaves(g);
    }
    function flow(g,t,zoom,cx) {
        Ridge.roots(g,t,zoom,cx);
        for(const [x,w,drift,id] of [[548,10.5,1.03,12],[765,23.5,.92,28],[795,3.8,.87,36],[1006,12.6,.98,58]]) {
            if(x<cx-1180/zoom-w*2)continue;
            if(x>cx+1120/zoom+112)continue;
            Water.cascade(g,x,Ridge.Y(x)+24,w,t,id,drift);
        }
    }
    return {whale,flow};
})();
