const Valley=(()=>{
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const herbs=['#153643','#175243','#377345','#739637','#c1ce42','#fff19b'];

    function foliage(g,x,y,w,h,seed,palette=herbs,density=1) {
        const r=rnd(seed),n=floor(18*density+6),last=palette.length-1;
        const tint=l=>palette[clamp(floor(l*(last+.6)),0,last)];
        for(let i=0;i<n;i++){
            const angle=r()*tau,d=sqrt(r()),u=d*cos(angle),v=d*sin(angle);
            const xx=x+w*u*.89,yy=y+h*v*.84,W=w*(.13+r()*.26),H=h*(.25+r()*.29);
            const light=.27+.16*u-.27*v+r()*.15;
            spot(g,xx,yy,W*.92,H*.71,tint(light-.17),-.18);
            for(let j=0;j<38*density;j++){
                const a=r()*tau,z=sqrt(r()),A=z*cos(a),B=z*sin(a);
                const l=light+.14*A-.23*B+.18*(r()-.47);
                const px=xx+A*W,py=yy+B*H*.81,sz=W*(.06+r()*.21);
                const rot=r()*1.69-1.11;
                dab(g,px,py,sz,sz*(.42+.46*r()),tint(l),rot);
                if(l>.49 && r()>.45)dab(g,px+sz*.21,py-sz*.53,sz*.78,sz*.36,tint(l+.17),rot);
            }
        }
    }
    function distantTree(g,x,y,h,seed) {
        const r=rnd(seed);
        const pal=['#154548','#1b5546','#2d704b','#519451','#82ac4b','#bad065'];
        const a=x+h*(r()-.36)*.3;
        draw(g,`M${x-h*.062} ${y}Q${a-4} ${y-h*.47} ${a} ${y-h} L${x+h*.04} ${y}`,'#244449');
        for(let i=0;i<4;i++){
            const b=a+(i-1.5)*.136*h,c=y-h*(.7+r()*.36);
            stroke(g,`M${x} ${y-h*.35} Q${b} ${y-h*.72} ${b} ${c}`,'#234241',h*.035);
            foliage(g,b,c,h*(.12+r()*.12),h*(.09+.06*r()),seed+13*i,pal,.62);
        }
    }
    function rock(g,id,x,y,scale,mist,t) {
        put(g,x,y,scale);
        plate('karst'+id,-222,-178,444,536,1.3,c=>{
            const r=rnd(id*192);
            const face=['#213f51','#2a535e','#3f656a','#567f80','#83978a','#bab089'];
            for(let j=0;j<33;j++){
                const X=(j%2?1:-1)*(150-4.52*j),Y=r()*9-11,Z=(1-abs(X)/170);
                const H=(44+157*Z)*(.54+r()*.56),W=(11+r()*20);
                put(c,X,Y);
                const dx=-X*.27;
                const d=draw(c,`M${-W} 0 l${W*.4} -21 L${W} -9 L${W*.76} 15 L${.42*W+dx*.7} ${H*.69}
                    L${dx} ${H} l-8 ${-r()*33} L${-W+dx*.42} ${H*.4}Z`,face[1]);
                c.clip(d);
                for(let i=0;i<45;i++){
                    const xx=r()*W*2-W,h=r()*H*1.15,b=1+r()*10,z=r()*H*.41-16;
                    draw(c,`M${xx} ${z} l${b*.88} ${-7*r()} L${xx+b+dx*.64} ${h} l${-b*.6} 18Z`,face[clamp(floor(1.34+xx/W*1.31+r()*2.9),0,5)]);
                }
                c.restore();
            }
            for(let i=0;i<18;i++) {
                const X=r()*290-145;
                distantTree(c,X,-17,(17+r()*60)*(1-abs(X)/240),id+i);
            }
            for(let i=0;i<51;i++) {
                const px=r()*320-160,h=r()*70;
                stroke(c,`M${px} -10 q4 16 -4 ${h}`,'#1b5850',.7+r()*2);
                for(let j=0;j<10;j++) dab(c,px-j*.5,h*j/10-6,1+r()*3,1.4,herbs[j%3],.65);
            }
            for(let i=0;i<19;i++)foliage(c,i*17-153,-8-r()*9,20+r()*12,12+r()*16,81*i,herbs,.65);
            // The rock is cached. Water and its spray are drawn in world time.
            c.globalCompositeOperation='source-atop';
            alpha(c,mist,()=>box(c,-222,-178,444,536,'#8dc1df'));
            scumble(c,2.4);
        }).draw(g);
        for(const [xx,w] of [[-72,6],[91,10],[109,2]]) {
            const z=.64+.52*Math.abs(sin(id*37+xx));
            alpha(g,1-mist*.83,()=>Water.cascade(g,xx,-9,w*z,t,id*38+xx,.11+.048*z,scale));
        }
        Water.fern(g,-108,-16,75,t,id,.75);
        Water.fern(g,33,-12,56,t,id+13,.75);
        g.restore();
    }
    const distance=[
        ['#3a7087','#467f92','#568e97','#679f97','#96b88b','#b6cb88'],
        ['#1b516a','#245f71','#306c76','#388069','#689551','#a2b454'],
        ['#184354','#21535a','#2a6360','#3e7654','#61904d','#95af48']
    ];
    function ridge(c,i) {
        const r=rnd(286+i),pal=distance[i];
        const at=x=>482+i*79+63*sin(x*.004-i*1.55)+89*noise(x*.0036,29+i)+50*noise(x*.0092,i*11)+17*noise(x*.029,9+i);
        const sun=(x,y)=>(noise(.014*x,.028*y)*.55+noise(x*.005,y*.009)*.71+noise(x*.037,y*.069)*.31);
        let d='M-220 965';
        for(let x=-220;x<=2270;x+=3)d+='L'+x+' '+at(x);
        draw(c,d+'L2270 965Z',pal[0]);
        for(let f=0;f<21;f++) for(let x=-201;x<2260;x+=4.5+r()*8) {
            const y=at(x)+f*9+r()*12;
            const w=(.78+i*.24)*(.72+r()*.65)*(10+f*.23);
            const l=.275+sun(x,y)+.12*r();
            const tone=a=>pal[clamp(floor(a*5),0,5)];
            spot(c,x,y,w,w*.93,tone(l-.21));
            for(let j=0;j<17;j++){
                const a=r()*tau,v=sqrt(r()),u=v*cos(a),b=v*sin(a),h=w*(.18+r()*.29);
                const color=tone(l+u*.16-b*.24+r()*.27-.17);
                spot(c,x+w*u,y+w*b,h,h*.91,color,r());
                dab(c,x+w*u+h*.3,y+w*b-h*.7,h*.85,h*.66,tone(l+u*.18-b*.23),-r());
            }
        }
        c.globalCompositeOperation='source-atop';
        box(c,-220,250,2500,585,ramp(c,0,402+80*i,0,665+76*i,'#7cc0de02','#abd2e539'));
        scumble(c,3.8,1.12);
    }
    function hills(g,t,travel,drop) {
        for(let i=0;i<3;i++) {
            const shift=travel*[.023,.074,.15][i]+t*(i+1)*1.5;
            put(g,-shift,drop*(1+i*.148)-4);
            plate('ridge'+i,-220,259,2490,703,1,c=>ridge(c,i)).draw(g);
            g.restore();
        }
    }


    function flower(g,x,y,h,c,bend,scale=1) {
        const lean=h*bend,red=c==='#e8602b',yellow=c==='#ffd43e';
        stroke(g,`M${x} ${y}q${lean*.28} ${-h*.58} ${lean} ${-h}`,'#476630',1.45*scale);
        dab(g,x+lean*.24-6*scale,y-h*.39,7.6*scale,2.1*scale,'#799033',.68);
        put(g,x+lean,y-h,scale,bend-.36,scale*(.66+.23*sin(x)));
        const petals=red?7:9;
        for(let i=0;i<petals;i++){
            const a=tau*i/petals+.16*sin(i*11+x),z=5+1.013*cos(x+i);
            const shade=red?'#bc3d29':yellow?'#e49524':'#cac1a3';
            spot(g,7*cos(a),7*sin(a)+1,z,3.54,shade,a);
            spot(g,7*cos(a),7*sin(a),z,3.32,c,a);
            if(i%2===0)dab(g,6*cos(a),6*sin(a),z*.63,1.31,'#ffe9ac8a',a);
        }
        for(let j=0;j<petals;j++) {
            const a=tau*(j+.19)/petals,z=5+.8*sin(j+x);
            dab(g,7*cos(a),7*sin(a),.58*z,.32,'#99523b38',a-.21);
        }
        spot(g,0,0,4.7,4.25,'#b76721');
        spot(g,0,-1.7,4.3,3.6,'#ed9f21');
        spot(g,1,-2.62,3.7,1.88,'#ffde57');
        for(let i=0;i<9;i++){
            const a=i*2.39;
            spot(g,2.9*cos(a),2.3*sin(a)-1,.6,.51,i%3?'#ffe77c':'#bc6b24');
        }
        g.restore();
    }
    const field=['#123d42','#15504a','#285b3b','#49763b','#779538','#99af44','#b6cb50','#d1d65d','#f7df76','#ffefad'];
    function blade(g,x,y,h,w,bend,col) {
        const u=h*bend;
        g.fillStyle=col;
        g.beginPath();g.moveTo(x,y);
        g.quadraticCurveTo(x+.31*u-w,y-h*.73,x+u,y-h);
        g.quadraticCurveTo(x+.26*u+w,y-h*.58,x+w*.25,y+2);
        g.fill();
    }
    return {rock,herbs,foliage,flower,blade,field,hills,distantTree};
})();
