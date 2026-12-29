// The shore is built in receding planes. Horizontal marks on the water shorten towards the horizon.
const Coast=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    function sea(g,t,h,offset=0,traffic=true){
        LevantSky(g,t,offset*.32,h);
        put(g,0,h);
        B(g,0,0,1600,920-h,R(g,0,0,0,335,'#527db0','#308db8','#109ab7','#35bdc6','#a6e4cc'));
        put(g,-offset,0);
        plate('brine',-420,-179,2460,805,1,c=>{
            const r=rnd(600);
            for(let k=0;k<2;k++){
                const y=x=>-(1-k*.42)*(10+65*(.5+.5*cos(.005*x+1.6*k))+40*fbm(x*.006,5*k+9)+18*noise(.038*x,4*k));
                for(let x=-420;x<2040;x+=2){
                    const a=Math.min(-2,y(x));
                    B(c,x,a,3,7-a,k?'#618da0':'#93b7c8');
                    if(y(x+12)>a)B(c,x,a,3,(y(x+12)-a)*2,k?'#82a8ad':'#b0c9cd');
                    if(k&&x%4===0){
                        const v=1+r()*6;
                        B(c,x,-v+4,2+r()*11,v+1,r()>.3?'#e6dcc1':'#c3d6c6');
                        B(c,x,-v+4,3+r()*8,1.3,'#b59681');
                    }
                }
            }
            B(c,-420,4,2460,3,'#cedecc');
            for(let j=0;j<12500;j++){
                const x=r()*2460-420,y=7+445*r()**1.8,z=.13+.87*y/300;
                const f=fbm(x*.003,y*.025);
                dab(c,x,y,2+r()*68*z,.5+r()*4*z,f<-.1?'#20548c33':f>.20?'#ddfff55a':'#d7eff825',.01*noise(x,y));
            }
            scumble(c,1.7,.64);
        }).draw(g);
        g.restore();
        const r=rnd(412);
        for(let i=0;i<640;i++){
            const x=r()*2360-340-offset,y=9+r()**1.45*390,z=.2+y/315;
            // Advance the seed even when a glint is dark.
            const a=sin(3*t+r()*12+i*.1),length=r()*18+3;
            if(a<.14)continue;
            const w=length*z*a;
            E(g,x,y,w,.42+z*1.36,'#fffeedb9');
            if(i%11===0&&a>.78){E(g,x,y,1,1+z*(a-.78)*63,'#fffada');glow(g,x,y,20*z,'#fffbdd9a')}
        }
        g.restore();
        if(traffic)Navigation.distant(g,t,h,offset);
    }

    // Terracotta and chalk, painted once into the harbour or the drifting district.
    function cottage(g,r,x,y,k){
        put(g,x,y,k);
        const w=29+31*r(),h=19+31*r(),a=w*.59;
        const wall=['#fff5cd','#f5d894','#fad3a0','#fff2d6','#f8c789'][Math.floor(r()*5)];
        B(g,-w,-h,w*1.52,h,wall);B(g,-w,-h,w*.57,h,'#82849a');
        D(g,`M${-w} ${-h}l${w*.29} -18l${w*.29} 18Z`,'#ad9c99');
        B(g,-w,-h,w*1.56,4,'#714957a8');
        B(g,-w*.16,-h-23,w*.14,21,'#ad8275');
        B(g,-w*.18,-h-24,w*.19,3,'#664354');
        D(g,`M${-w*.74} ${-h-19}h${w*.98}l${w*.37} 20h${-w*1.08}Z`,r()>.45?'#d36235':'#bc5041','#89404a',1);
        L(g,`M${-w-3} ${-h+2}l${w*.28+3} -21h${w*.96}`,'#ffbb6c',2.4);
        for(let i=0;i<44;i++)dab(g,(-.69+r()*.92+i*.006)*w,-h-17+i*.38,1+r()*3,1,r()>.47?'#ffcf6a94':'#98343595',.05);
        for(let j=0;j<3;j++)for(let i=0;i<(h>35?2:1);i++){
            const u=w*(-.32+.31*j),v=-h+7+16*i;
            B(g,u-1.6,v-1,8,11,'#e4ad78');B(g,u,v,5,9,r()>.5?'#28616b':'#414458');
            B(g,u-1,v+9,8,1.5,'#fffce2'); B(g,u+1,v+1,1.5,4,'#97c2bc');
        }
        B(g,-w*.8,-h+6,5,9,'#35486b');
        g.restore();
    }
    function crown(g,r,x,y,w,h,far=false){
        const pal=far?['#224761','#2b6660','#4c8765','#73a555','#adca56']:['#123747','#18534d','#337347','#61963a','#a3bc39'];
        E(g,x,y,w*.84,h*.88,pal[0]);
        for(let i=0;i<115;i++){
            const a=r()*tau,d=Math.sqrt(r()),u=cos(a)*d,v=sin(a)*d;
            const q=clamp(.38+.28*u-.38*v+.47*noise(x*.37+u*3,v*4)+r()*.18);
            dab(g,x+u*w*.94,y+v*h*.94,(.08+r()*.19)*w,h*(.04+r()*.10),pal[Math.min(4,Math.floor(q*5))],r()-.9);
        }
    }
    function village(g,x,y,k){
        put(g,x,y,k);
        plate('village',-347,-435,2675,1100,1.2,c=>{
            const r=rnd(320),ground=x=>110+110*sin(x*.006-2.1)+85*sin(x*.002+1.9)+55*noise(x*.009,6);
            for(let i=0;i<7;i++){
                for(let x=-150;x<2020;x+=35){
                    const y=ground(x)+i*91;
                    B(c,x-40,y+40,86,220,'#2d615a');crown(c,r,x,y+34,58,50,true);
                    if(r()>.42)crown(c,r,x,y-23,9+10*r(),45+48*r(),true);
                    if(r()>.36)cottage(c,r,x,y+34,.9+i*.19);
                    if(r()>.35)crown(c,r,x+20,y+48,25+40*r(),22+22*r(),i<3);
                }
            }
            // The camera can look past the last house at either end.
            // Finish the headland along the water with stepped gardens.
            for(const sign of [-1,1]){
                const x=sign===1?2020:-150,y=ground(x)+37;
                put(c,x,y,sign,0,1);
                D(c,'M-24 0Q39 -3 56 41L91 61L101 97L141 106L154 148L208 174L217 399L-38 512Z','#335852');
                for(let j=0;j<1000;j++){
                    const a=r()*202,b=a*.82+205*r();
                    dab(c,a,b,r()**3*16+1,1+3*r(),j%2?'#ffdea84f':'#24495385',-.12);
                }
                for(let j=0;j<29;j++){
                    const a=r()*186,b=a*.83+43*r();
                    crown(c,r,a,b,16+18*r(),11+22*r(),true);
                }
                crown(c,r,36,-8,15,61,true);
                for(let j=0;j<5;j++)crown(c,r,65+j*14,51+j*12,18,23);
                for(let j=0;j<15;j++){
                    const a=r()*180,b=a*.87+21;
                    dab(c,a,b,3+r()*8,3,j%2?'#ec8652':'#ffce67',-.36);
                }
                c.restore();
            }
            scumble(c,1.6,.88);
        }).draw(g);g.restore();
    }
    function tower(g){
        const line='#664054';
        D(g,'M-42 2L-25 -179H25L44 0Z','#fff3ce',line,2);
        for(const y of [-150,-78]){
            const w=26+(y+170)*.1;
            D(g,`M-${w} ${y}q${w} 7 ${2*w} 0l4 37q-${w+4} 9 -${2*w+8} 0Z`,'#ce4533');
        }
        D(g,'M-42 2L-25 -179H-4Q-18 -62 6 2Z','#42477475');
        D(g,'M-28 -175L-37 -188H37L28 -175Z','#303e55');
        B(g,-20,-222,40,34,'#1c4554');
        for(let i=-16;i<19;i+=12) B(g,i,-218,8,24,i>0?'#fffabc':'#a2decd');
        D(g,'M-28 -222Q-25 -238 -4 -245L0 -259L4 -245Q25 -238 28 -222Z','#b63e31',line,1.5);
        D(g,'M-5 -225Q-5 -236 0 -242Q15 -239 20 -225Z','#ff8454');
        B(g,-30,-224,60,4,'#523c46');
        L(g,'M-37 -186V-204Q0 -199 37 -204V-186 M-36 -197Q0 -193 37 -197','#17394e',2);
        for(let x=-36;x<=36;x+=9)B(g,x,-204,1.8,17,'#254052');
        for(const y of [-45,-102,-138]) D(g,`M6 ${y}v-11a4 4 0 0 1 8 0v11Z`,'#21516c','#aa7165',1);
        D(g,'M-6 2V-24Q5 -40 16 -24V2Z','#51455a');
        glow(g,11,-207,32,'#fff7b785');
    }
    function island(g,t,x,y,k){
        put(g,x,y,k,.013*sin(t*1.4));
        plate('isle',-551,-478,1080,745,1.45,c=>{
            const r=rnd(344),bank=x=>-32+29*sin(x*.013)+27*sin(x*.007+1.25)+45*noise(x*.007,5);
            // The inverted terrain is cut into vertical terraces.
            D(c,'M-462 12L-365 -52L80 -101L446 8L360 85L91 171L-247 130Z','#284960');
            for(let x=-442;x<450;x+=8){
                const y=bank(x),b=(1-(x/460)**2)**.78*(173+87*fbm(x*.009,8))+9;
                if(b<y) continue;
                const w=r()*45+11,u=(x>0?.16:0)+r()*.84;
                const col=['#243951','#2b4a60','#3c5a6a','#626e75','#898073'][Math.floor(u*4.99)];
                D(c,`M${x-w*.4} ${y}h${w}l${-w*.3-x*.04} ${b-y-9}l${-w*.4} 10Z`,col);
                for(let j=0;j<16;j++)dab(c,x+w*r()*.45,y+(b-y)*r(),2+r()*10,2+r()*2,r()>.48?'#f1cb9433':'#08325145',1.45+r()*.4);
            }
            for(let i=0;i<3;i++){
                for(let x=-405+i*20;x<425;x+=21){
                    const y=bank(x)+i*27-36;
                    crown(c,r,x,y-14,38+r()*23,24+20*r(),true);
                    if(i===0&&r()>.6)crown(c,r,x,y-70,9+13*r(),58*r()+37);
                    if(i===0&&x>76&&x<195)continue;
                    if(i===0&&r()>.5||i===1&&r()>.72)cottage(c,r,x,y-17,.71+r()*.73);
                }
            }
            put(c,126,-106,1.09);tower(c);c.restore();
            cottage(c,r,173,-85,.97);
            for(let x=-448;x<456;x+=12){
                const y=bank(x)+35+15*noise(x*.03,1);
                crown(c,r,x,y,23+r()*22,19+r()*22);
                if(r()>.51){
                    const d=(1-(x/460)**2)*r()*121+23;
                    for(let j=0;j<d;j+=3)dab(c,x-9*sin(j*.033),y+j,(d-j)*.08+1,6,r()>.37?'#276455':'#76983d',.25);
                }
            }
            // Mooring lines and hanging roots.
            for(let j=0;j<14;j++){
                const x=r()*495-311,w=r()*149+31,b=40+r()*114;
                L(c,`M${x} 61q${w*.4} ${b} ${w} 0`,'#132f43',1.5);
            }
            for(let i=0;i<500;i++)dab(c,r()*818-402,r()*39-4,2,1.1,r()>.45?'#ffbb50':'#f27748');
            scumble(c,1.8,.85);
        }).draw(g);
        put(g,126,-387);
        L(g,'M0 0V-63','#513e41',2);
        D(g,`M0 -61Q-25 ${-65+8*sin(9*t)} -54 ${-57+7*sin(9*t-2)}L-40 -49L-53 ${-37+6*sin(9*t-1)}Q-18 ${-40+6*sin(9*t)} 0 -42Z`,'#e64b30');
        g.restore();
        const flash=Math.pow(max(0,cos(t*2.35)),18);
        glow(g,137,-332,38+115*flash,'#ffea897d');
        E(g,137,-332,8+107*flash,2+flash*3,'#fffde4');
        g.restore();
    }
    return {sea,island,village,crown};
})();
