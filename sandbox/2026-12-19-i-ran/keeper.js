// Mara, keeper of the summer light. Her eyes follow the moving reflection.
// Head space is centred at the eyes. The plait is anchored behind the ear.
const Keeper=(()=>{
    const {sin,cos,PI,abs,min,max,s,mix,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow}=Gouache;
    const line='#512c27',skin='#fdc38b',base='#a44225',dark='#632b20',light='#dd6430';
    function eye(g,x,y,w,a,look,smile,brow,up){
        put(g,x,y,w,0,1);
        const far=x<0;
        // The soft end of each brow points towards the temple.
        put(g,0,-19-brow-1.6*smile,far?-1:1,far?.052:-.036,1);
        D(g,'M-16 2C-10 -4 -1 -7 8 -4Q14 -2 17 2C9 -1 3 -3 -5 -.2Q-13 4 -16 2','#7c3023');
        L(g,'M-13 1Q-9 -4 1 -5M-10 2Q-6 -1 -2 -1M9 -3L13 -1','#943c28',.78);
        g.restore();
        const iris=look*4.06-1.18,outer=far?-1.1:1;
        const l=2-1.6*outer,r=1.35+.9*outer;
        const top=`M-13 ${r}C-8 ${5-19*a} 6 ${6-21*a} 13 ${l}`;
        const rim=top+`Q5 ${8+8*a} -5 ${5+3*a}Q-10 7 -13 ${r}Z`;
        if(a>.045){
            g.save();g.clip(D(g,rim,R(g,0,-9,0,9,'#b67c65','#fff2dc','#fff4d8')));
            put(g,iris,up);
            E(g,0,-1.7,7.18,11,'#212f31');
            E(g,.35,-1,6.17,10.05,R(g,0,-7,0,9,'#20272b','#225355','#71997a','#adc276'));
            E(g,-.15,-2.5,4.27,8.6,'#16272a');
            L(g,'M-4 4L-3.1 5.8M3.3 6L4.1 4.5M-.1 7L1 7.3','#ffe595',.63);
            E(g,2.38,-4.75,1.97,2.18,'#fffbea');E(g,-3.35,4.25,.84,.83,'#fffae5');
            g.restore();g.restore();
            L(g,`M-9 ${-3-6*a}Q-5 ${-3-12*a} 3 ${-2-11*a}`,'#a3593a9c',.67);
            L(g,`M-6 ${5+3*a}Q1 ${7+3*a} 6 ${4+3.6*a}`,'#a55d4b',.64);
        }
        D(g,top+`Q15 ${-2+2*(1-a)} 16 -3Q14 -2 12 ${-1-2*a}
             C6 ${4-21*a} -8 ${3-20*a} -14 ${r}Z`,'#412422');
        L(g,top,'#43221d',.87);
        L(g,`M9 ${2-8*a}l2 -2M12 ${1-4*a}l3 -2`,'#5d2920',.85);
        g.restore();
    }
    function brass(g,x,y,k){
        put(g,x,y,k);
        E(g,0,0,10,10,line);E(g,0,0,9,9,'#be7a37');E(g,0,-1,7,7,'#ffc460');
        D(g,'M-6 -2Q-2 -3 0 0Q1 -3 6 -4Q2 -1 0 4Q-2 0 -6 -2','#884424');
        E(g,1,-6,3,.83,'#fff4b6');g.restore();
    }
    function keeper(g,x,y,k,t,smile,look,tilt,blink,nod=0,turn=0,voice=0,gallery=null){
        const a=sin(5.5*t),b=sin(5.1*t-1.6),c=cos(4.23*t),w=14*b+5*a;
        // The shoulders respond to the breath. The head rocks on the
        // occipital joint. Let the ear and the chin describe different arcs.
        const breath=sin(t*3.1-.52),yaw=turn+.12*sin(2.4*t);
        const pitch=.66*tilt+.059*nod-.023*smile+.012*sin(3.1*t);
        const brow=1.8*nod+1.6*(1-blink)-.65*breath;
        const up=-1.52*nod-.93*smile+.6*cos(t*3.5)+(gallery?.eyes??0);
        put(g,x,y,k,.23*tilt);
        g.translate(0,2.4*breath);
        if(gallery)g.transform(1,gallery.slope,0,1,0,0);
        function skull(){
            put(g,0,81,1,pitch);
            g.translate(7*yaw,-81+3.9*nod-.6*breath);
            if(gallery)g.transform(1,-gallery.slope,0,1,0,0);
        }
        skull();
        // Hanks blowing out behind her before the braid.
        D(g,`M-74 25Q-102 -87 -18 -99Q81 -128 106 -38
          Q119 -7 138 ${13+8*a}Q126 11 115 4
          C139 39 166 ${43+9*b} ${184+w} ${25+14*b}
          Q${183+w} ${56+a*11} 136 57Q180 ${72+7*b} 187 ${119+10*a}
          Q156 80 114 90L123 105Q94 103 80 94L69 122L25 89L-30 98L-77 57L-89 66Q-89 42 -74 25`,
          R(g,12,-98,22,121,'#be4d24','#8d2d1f','#572520'),line,1.05);
        D(g,`M93 -9Q96 51 149 ${51+11*b}Q104 56 93 -9M69 -16Q99 65 144 81Q116 77 91 56L109 86Q66 72 69 -16`,'#642419');
        L(g,`M91 -53Q127 ${67+6*a} ${183+w} ${12+10*b}
            M113 53Q161 ${59+10*a} 175 ${86+15*b}M137 64Q188 77 195 ${112+11*b}`,'#6b261be3',.78);
        g.restore();
        // Neck overlaps the blue lining of the keeper's coat.
        D(g,'M-97 142Q-102 88 -51 81L71 79Q113 73 111 121L104 184L-88 188Z','#173752',line,1.3);
        D(g,'M-30 56Q2 65 36 42Q31 75 44 106L70 131L-14 183L-71 133Q-23 114 -30 85Z',skin,line,1);
        D(g,`M-30 68L34 62Q31 87 39 100Q27 94 13 ${101+4*nod}Q-8 104 -28 91Z`,'#bb6542');
        D(g,'M-29 108Q-17 130 -12 142L38 102L61 128L0 189L-73 144Z','#f4e3ba',line,.96);
        if(gallery){
            D(g,'M-153 236Q-177 296 -158 354L-147 478L174 478L175 381Q189 310 153 212Z','#143748',line,1.4);
            D(g,'M-122 248Q-128 319 -91 356L107 355L158 271L-82 254Z','#1b4754');
        }
        D(g,'M-163 323Q-160 186 -149 167L-94 127L-95 87L-58 105L-11 156L47 106L108 84L105 122Q158 151 163 174L201 309Z',
            R(g,-116,145,176,190,'#1a4756','#235a61','#123549'),line,1.38);
        D(g,'M-161 243L-140 172L-97 135L-102 161L-114 157L-130 178L-119 172Z M-62 179L-13 172L-36 192L-13 227Z M141 309L119 206L151 243L131 182L166 219L211 321Z','#122f41');
        D(g,'M-94 90L-113 121L-68 139L-80 155L-16 164L-13 154L-57 105Z M113 85L37 113L-13 159L-7 171L60 148L58 141L119 113Z','#f9edc3',line,1.1);
        L(g,'M-103 119L-63 136M-69 151L-26 159M12 158L57 144M67 133L111 112','#bc7437',2);
        L(g,'M-11 169L-3 285M-6 170L2 243M-144 169Q-108 164 -93 166M-128 198L-132 211M-135 226L-141 239','#84b19a',.9);
        if(gallery){
            D(g,'M109 145Q146 161 159 174Q185 206 175 269Q163 314 183 333L199 405L123 423L114 348Q125 335 117 313C90 276 78 193 109 145Z',
              R(g,94,152,158,309,'#21505b','#1d434f','#123146'),line,1.06);
            D(g,'M118 160Q95 204 101 228L109 216Q91 243 121 304Q85 273 87 212Q90 164 118 160','#102b41');
            L(g,'M116 152Q146 165 162 188M127 165L143 173M107 294L117 309L145 313M170 333Q163 331 151 316M-146 173Q-162 198 -162 221','#77aea0',.85);
            L(g,'M-104 141L-45 170L-58 182L-15 176M0 181L77 151L70 140L115 121','#102537',2.2);
            L(g,'M-9 174Q-1 214 -6 296M5 210L3 286M-37 214Q-45 217 -63 236','#122d42',1.22);
            D(g,'M-101 144Q-139 157 -155 183L-136 167L-119 169Z','#75968a');
            L(g,'M-110 120L-85 131M-72 153L-34 160M27 150L54 140M70 127L102 107','#f8c46e',1.02);
        }
        brass(g,-9,162,1.12);brass(g,7,205,.72);brass(g,11,245,.72);
        skull();
        // Windward cheek and jaw.
        const jaw=2.28*voice-.86*smile;
        D(g,`M-75 -29C-69 -94 26 -108 71 -44L62 13Q60 47 28 67
             Q${2+8*yaw} ${84+jaw} ${-12+7*yaw} ${88+jaw}
             Q${-25+7*yaw} ${93+jaw} ${-37+6*yaw} ${86+jaw}
             Q${-63+4*yaw} 69 -71 47Q${-78+4*yaw} 32 -75 -29`,
             R(g,-55,-9,24,80,'#f3af7b','#ffcf98','#f9be83'),line,1.12);
        L(g,`M-71 41Q-69 57 ${-43+5*yaw} ${79+jaw}`,'#ffe5ab',1.8);
        D(g,'M37 -17Q42 22 58 26L56 1Z','#ce7851');
        D(g,'M-74 -17L-65 -43L-36 -61L-49 -36L-16 -57Q-4 -28 40 -16Q37 4 57 29L70 -19L33 -80L-36 -84Z','#de8b55');
        D(g,'M-81 -6Q-86 -85 -21 -97Q57 -116 92 -52L93 35Q83 24 74 9L63 19L54 37L43 -17Q21 -29 12 -52Q24 -22 31 -21Q-13 -32 -23 -67Q-35 -39 -57 -36L-46 -54Q-70 -44 -81 -6Z',
            R(g,-20,-104,3,-4,'#b64522','#a23520','#812b20'),line,.95);
        D(g,`M-25 -65Q-72 -67 -92 ${-19+6*c}Q-91 -55 -42 -74
           M-74 -39Q-91 -4 -80 ${26+6*a}Q-101 -9 -74 -39
           M4 -91Q36 -102 65 -61Q36 -90 4 -91M31 -62Q51 -40 61 -39L54 -52L83 -22Q56 -29 31 -62`,light);
        D(g,'M-65 -62L-50 -78L-56 -67L-30 -82L-38 -73L-21 -81L-28 -74L-65 -59M-13 -79L6 -85L3 -80L14 -83L24 -77L7 -73L9 -77L-4 -71Z','#f487428c');
        L(g,`M-21 -65Q-32 -35 -67 -25M-28 -81Q-66 -75 -93 ${-35+5*b}M-21 -71Q-13 -52 20 -36
           M-49 -87Q32 -125 75 -74M29 -81Q47 -51 79 -39M51 -10Q43 10 54 38
           M-40 -89Q-7 ${-126+5*b} 38 -92M-13 -83Q69 -146 100 ${-44+5*a}`,'#6c2c1de3',.85);
        D(g,`M-23 -66Q-22 -36 ${-40+4*a} -26Q-17 -33 -23 -66`,base,line,.57);
        D(g,'M55 8Q62 -16 76 -8C93 7 70 42 57 32',skin,line,.87);
        L(g,'M62 15Q71 -10 77 5Q78 10 71 16Q63 16 66 23','#9e4b2d',.87);
        E(g,64,32,3.8,3.8,line);E(g,64,31.8,3.1,3.1,'#ffd070');
        put(g,64,34,1,-pitch+.068*sin(t*7)+.096*nod);g.translate(-64,-34);
        L(g,'M64 34V49','#ad6430',1.23);
        E(g,64,50,3.3,5,'#157772');E(g,65,48,1,1.6,'#ddfcb8');g.restore();
        D(g,`M88 -40Q94 -9 140 ${9+w*.6}Q106 1 101 -12Q110 9 132 ${21+7*a}
            Q91 8 88 -40M46 -8Q55 6 54 38Q46 20 46 -8`,'#89321d');
        L(g,`M57 -39Q39 -88 -18 -93M23 -71Q49 -54 54 -52M-63 -58Q-80 -49 -87 ${-21+7*a}
            M46 -3Q55 11 49 32M112 20C132 23 161 ${75+15*a} 195 ${41+11*b}`,'#77291ace',.72);
        L(g,'M23 -83l8 3m-3 -5l12 6M-29 -88l-14 7m-1 3l-5 4M79 -56l-4 -5','#ef874781',1.18);
        if(gallery){
            // Flyaways on the lit edge, clear of the line of the iris.
            const v=sin(5.47*t)+.45*sin(t*7.2);
            D(g,`M-83 -13Q-100 -70 -21 -86Q-75 -81 -86 ${-40+5*v}Q-86 -47 -79 -56Q-87 -35 -83 -13
                M-43 -91Q-2 -114 44 -92L30 -99Q7 -107 -43 -91`,'#ffc471');
            L(g,`M-90 ${-38+5*b}Q-92 -81 -41 -93Q28 -113 62 -80M-92 ${-4+4*v}Q-107 -43 -81 -65M-69 -62Q-53 -79 -25 -80M113 20Q160 71 ${191+w} ${21+17*v}`,'#ef9849',.83);
            D(g,'M30 -44Q48 -36 66 -32L60 -39L76 -25Q68 -21 54 -30L62 -20Z','#bf4222');
            L(g,'M-62 61Q-46 85 -24 88M-72 23L-71 42M-73 -14L-75 -4','#ffde89',1.36);
        }
        // One little sea daffodil tucked above the ear.
        put(g,79,-34,1,.21*b);
        D(g,'M0 0Q13 -21 38 -17Q19 -4 0 0M-4 3Q-19 -9 -10 -27Q2 -16 -4 3','#296854',line,.82);
        for(let i=0;i<6;i++){
            g.rotate(PI/3);
            D(g,'M0 2Q-10 -4 -7 -12Q-5 -18 -1 -15Q1 -21 7 -14Q11 -5 0 2','#fff7cf','#8d4430',.7);
            D(g,'M0 0L-3 -9L2 -5L4 -11L3 -1','#ffdf96');
        }
        E(g,0,0,5.2,5.2,'#ee7932');E(g,1,-1,3.6,3.9,'#ffd444');g.restore();
        // A small turn opens the far orbit, then the mouth responds.
        const open=blink*(1-.168*smile+.022*breath);
        put(g,7.3*yaw,2.5*nod);
        eye(g,-52,-2,.75+.11*yaw,open,look,smile,brow*.85,up);
        eye(g,9,-3,1-.045*yaw,open,look,smile,brow+.6*nod,up);
        L(g,`M-35 -5Q-34 4 ${-41+3*yaw} 14Q-43 19 -38 21M-33 20Q-30 18 -28 21`,line,.91);
        L(g,'M-38 11L-39 14','#ffe8b8',1.45);
        for(const x of [-58,18]){
            put(g,x,17-2*smile,1,0,.49);glow(g,0,0,x<0?16:27,'#ed613947');g.restore();
            L(g,`M${x-6} 17l-2 3M${x} 16l-2 4M${x+5} 15l-1 4`,'#ce694e85',.75);
        }
        // The smile begins almost closed. A breath lifts the centre
        // of the lip before it settles, without pulling the corners apart.
        const m=smile,h=6.9*voice*(.82+.18*smile);
        put(g,-27.5,44+1.8*voice,1,.014-.046*m);
        const top=`M${-14-1.3*m} ${-1.7*m}
            C-8 ${1.06*m-.47*h} 4 ${2.8*m-.47*h} ${14+2.6*m} ${-3.2*m}`;
        const contour=top+`C10 ${2.65*m+.57*h} 1 ${1.8*m+.92*h} -5 ${m+.78*h}
            Q-11 ${.63*m+.6*h} ${-14-1.3*m} ${-1.7*m}Z`;
        if(voice>.04){
            g.save();g.clip(D(g,contour,'#873a32'));
            D(g,`M-19 -12H21V${-2.4*m+.44*h}Q7 ${m+.25*h} 1 ${1.35*m+.11*h}Q-9 ${m+.06*h} -19 ${-2*m+.24*h}Z`,
                R(g,-16,0,17,0,'#dbaf8a','#fff5da','#fff9de','#efd0a5'));
            E(g,-1,1.6*m+h,9,.35*h,'#db7965');g.restore();
            L(g,contour,'#8f4b39',.51);
        }
        L(g,top,'#6d3428',1.29-.38*voice);
        L(g,`M${13.6+2*m} ${-2.1*m}q2 -2 3.8 -.7`,'#984733',.79);
        L(g,`M-5 ${4.9+.9*h}q4 1.55 8 .3`,'#ac65499e',.76);
        L(g,`M-3 ${3.2+.9*h}q2 .5 5 -.12`,'#ffe6ae',1.09);
        g.restore();g.restore();
        // Loose plait. Each crossing follows the previous one with a delay.
        D(g,'M66 54Q72 78 39 106L65 91L57 104Q75 99 84 78Q99 101 119 95Q93 78 114 64Z',dark);
        let px=87,py=54;
        for(let j=0;j<7;j++){
            const d=j%2?1:-1;
            const x=px+2.5*sin(4*t-j*.36)+1.27+pitch*(8+2*j),y=py+24-j*.95;
            put(g,x,y,d*(1-.049*j),-.12*d,1-.049*j);
            D(g,'M-24 -29Q-10 -25 6 -19Q24 -10 23 1Q22 12 14 19L-5 11Q-29 5 -24 -29','#92341e',line,1);
            D(g,'M-19 -22Q-7 -16 11 -9L-4 -12L7 -5L-9 -12L-6 -8Q-18 -14 -19 -22','#ce5927');
            D(g,'M-22 -19Q-20 1 -3 2Q10 5 15 16Q-24 5 -22 -19',dark);
            L(g,'M-17 -12Q1 -7 8 3M5 -14Q17 -7 17 2M8 -2l4 4',dark,.68);
            L(g,'M-13 -21l7 3M-10 -18l5 3','#f1964a',.82);
            g.restore();px=x;py=y;
        }
        put(g,px,py,1,.2*c);D(g,'M-7 6Q-19 28 -3 53L3 41L18 52Q4 36 11 6',base,line,1);
        B(g,-14,2,27,9,'#f3bf52');g.restore();
        g.restore(); // skull
        g.restore(); // shoulders
        if(gallery){
            g.save();g.globalCompositeOperation="source-atop";
            const tint=gallery.sun;
            B(g,0,0,1600,900,R(g,x-93*k,y-45*k,x+163*k,y+20*k,"#ffb3462d","#73354414","#291b4c50","#22285b84"));
            alpha(g,tint,()=>glow(g,x-79*k,y-29*k,158*k,"#ffc06578"));
            g.restore();
        }
    }
    // Fade the completed reflection as one surface. A translucent fill
    // on every individual shape would expose the hidden neck and hair.
    return (g,...args)=>{
        if(g.globalAlpha>0)PortraitCel(g,c=>keeper(c,...args));
    };
})();
