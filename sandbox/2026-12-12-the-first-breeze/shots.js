// A single camera in whale coordinates. No scene substitution or crossfades.
const Breeze=(()=>{
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm,dab}=Gouache;
    const bell=(a,b,t)=>sin(PI*clamp((t-a)/(b-a)))**2;
    const blink=(t,...beats)=>1-beats.reduce((a,b)=>max(a,1-s(.023,.111,abs(t-b))),0);
    const stride=392, start=4.52,accel=.34,launch=7.78,landing=8.66;
    function travel(t){
        const u=max(0,min(t,launch)-start),acc=min(u,accel);
        const b=max(0,t-launch),c=max(0,t-landing);
        return stride*(acc*acc/accel+max(0,u-accel)*2)+2*stride*(b-(c<.31?c*c/.62:c-.155));
    }
    const distance=travel(10);
    function run(t){
        const q=travel(t)-distance,x=Ridge.X(q),base=Ridge.Y(x),slope=Math.atan((Ridge.Y(x+11)-Ridge.Y(x-11))/22);
        const phase=travel(min(t,launch))/stride;
        const p=mix(phase%1,.721,s(8.06,8.52,t)),rush=s(4.41,4.87,t)*(1-s(8.64,8.98,t));
        const l=clamp((t-launch)/(landing-launch)),air=4*l*(1-l);
        const f=clamp((p-.16)/.49);
        const leap=s(7.74,7.99,t)*(1-s(8.54,8.81,t));
        const bounce=bell(9.96,10.48,t),sniff=s(1.34,2.46,t)-s(2.64,3.17,t);
        const ground=mix(base,mix(Ridge.Y(Ridge.X(travel(launch)-distance)),Ridge.Y(Ridge.X(travel(landing)-distance)),l),
            s(launch,launch+.12,t)*(1-s(landing-.13,landing,t)));
        const lift=41*4*f*(1-f)*rush*(1-s(7.72,7.82,t))+air*224+58*bounce;
        const yaw=(.104*sin(PI*2*(p-.38)))*(1-leap)*rush+leap*(l-.47)*.44;
        const crouch=.5*bell(2.59,3.19,t)+.95*bell(4,4.81,t)+.47*rush*(1-air)*cos(PI*(p+.105))**6
            +.79*bell(8.58,9.09,t)+.45*bell(9.65,10,t)+.53*bell(10.47,10.85,t);
        const act={run:rush,cycle:p,dy:lift,leap,flight:l,crouch,tilt:yaw,touch:t-landing,remaining:-q,
            eyes:blink(t,.23,1.475,2.77,4.39,6.17,8.78,9.59,11.67,14.01,18.3),
            headTilt:.17-.48*s(.08,.99,t)+.33*sniff-.10*s(3.43,4.09,t)+.17*crouch+
                .26*rush+.85*s(8.90,9.66,t)+.09*s(10.25,11.38,t)-.78*s(12.25,14.36,t),
            ears:.063*sin(t*4.52)+.25*bell(.13,.96,t)-.045*s(.55,1.04,t)-.24*crouch+.08*bounce,
            look:1+3*s(.16,.76,t)-1.4*sniff-4*s(9.12,10.5,t),reach:.71*sniff,
            mouth:.49*sniff+.52*bell(3,3.56,t)+.38*rush+.7*bell(9.9,11.19,t),
            ground:dx=>Ridge.ground(q+dx)-Ridge.ground(q)-Math.tan(slope)*dx};
        return {q,x,y:ground-lift*Ridge.k,base,slope,act,lift};
    }
    function camera(t,b){
        const open=s(7.63,9.27,t),dip=s(8.63,10.49,t),leave=s(11.25,14.34,t),wide=s(12.05,18.52,t);
        const cruise=s(15,22.64,t),wt=t-12.5;
        const z=10.72+.57*s(.04,3.05,t)-3.95*s(3.29,5.68,t)-1.25*open+1.48*dip;
        const zoom=z*Math.exp(-.702*leave-1.397*wide-.071*cruise);
        const exit=s(12.23,17.92,t);
        const offset=204+56*s(.1,2.89,t)-107*s(4.05,6.89,t)+79*bell(7.19,9.27,t);
        const foreX=b.x+offset/zoom,foreY=b.base-(308-95*s(3.57,6.13,t)-69*open)/zoom;
        const x=mix(mix(foreX,1169-12*leave,dip),781-50*cruise,exit);
        const y=mix(mix(foreY,422-51*leave,dip),391+35*cruise,exit);
        const rot=(.022*cos(t*1.35)-.059*cruise)*exit;
        const slide=52*s(0,5,t)+.042*travel(t)+71*s(11,23,t);
        return {x,y,zoom,rot,slide,wide,ox:800+16*cruise,oy:450+17*sin(wt*1.34)*exit-24*cruise};
    }
    function drift(g,t,cam){
        const r=rnd(92853);
        for(let i=0;i<122;i++){
            const z=.23+r(),x=(r()*1860+56*t*z-cam.slide*3*z+7440)%1860-130;
            const y=r()*973-22+41*sin(t*z+35*i),w=(.21+r()**3)*z*2.7;
            alpha(g,.42+.4*sin(t*3+i),()=>{
                if(w>1.92)glow(g,x,y,w*7,'#ffec6686');
                spot(g,x,y,w*1.35,w,'#fffed2',i+t);
            });
        }
    }
    function blossom(g,t,cam){
        const r=rnd(412);
        for(let j=0;j<278;j++){
            const f=(t*(.067+.050*r())+r())%1,a=j+t*(1.9+r());
            const x=1086-799*f-r()*251,y=118+f*214+sin(t*1.67+r()*7)*33+r()*103-56*sin(PI*f);
            const thin=1-.71*s(1.02,9,cam.zoom),w=(.85+r()*2.9)*thin,h=(.57+abs(cos(t*4+j))*1.56)*thin;
            if(abs(x-cam.x)*cam.zoom>945||abs(y-cam.y)*cam.zoom>610)continue;
            alpha(g,s(0,.1,f)*(1-s(.8,1,f)),()=>{
                dab(g,x,y,w,h,j%5?'#ff9ea9':'#ffe6c8',a);
                spot(g,x+w*.31*cos(a),y-.41*h,w*.58,h*.67,'#ffdfc5',a);
            });
        }
    }
    // Grass and pollen kicked up by the hind feet. Launch positions are
    // sampled from the earlier contact, so the particles stay in the world.
    function scatter(g,t){
        if(t<4.64||t>9.46)return;
        for(let j=0;j<=7;j++){
            const start=j===7?8.66:4.768+j*.5,age=t-start;
            if(age<0||age>.76)continue;
            const r=rnd(5692+j);
            const x=travel(start)-distance-(j===7?-39:58);
            for(let i=0;i<37;i++){
                const v=.23+.52*r(),f=clamp(age/v);
                const xx=x+r()*55-22-age*(23+r()*172);
                const y=Ridge.ground(xx)-(3+64*r())*4*f*(1-f);
                const col=['#fbea8b','#587d29','#aaab42','#fffdd6','#fff9bd'][i%5];
                alpha(g,.88*(1-f*f),()=>dab(g,xx,y,.84+3.1*r(),.65+r()*1.14,col,8*age+i));
            }
        }
    }
    function underTree(g,t,b){
        const shade=Ridge.shade(b.q);
        if(shade<.0001)return;
        alpha(g,shade,()=>{
            // Long cool silhouettes, broken up by narrow shafts of sunlight.
            const q=b.q;
            put(g,q,Ridge.ground(q));
            glow(g,0,-103,387,'#0e305a43');
            const r=rnd(9137);
            for(let i=0;i<32;i++){
                const x=r()*2270-2755-q,y=r()*410-279;
                const z=24+r()*42;
                glow(g,x+9*sin(2.8*t+i),y,z,'#fff29138');
            }
            g.restore();
        });
    }
    function kernel(g,t,b){
        const k=Ridge.k,arrive=s(.03,2.626,t),wind=s(2.65,4.74,t);
        const follow=s(4.15,5.28,t),swirl=s(8.42,10.62,t),escape=s(11.22,14.64,t);
        const sx=776-(776-157)*arrive+415*wind+13*sin(4.72*t)*(1-arrive+wind);
        const sy=-397+231*s(.5,2.61,t)-158*s(2.67,3.84,t)+18*sin(t*5.2)*(1-arrive+wind);
        let x=b.x+k*mix(sx,386+62*cos((t-4.9)*3.36)-69*b.act.leap,follow);
        let y=b.base+k*mix(sy,-255+69*sin((t-4.87)*3.66)-193*b.act.leap,follow);
        x=mix(x,1222+9*sin(t*2.15),swirl)+546*escape;
        y=mix(y,418+23*sin(1.4*t-.88),swirl)-357*escape;
        const z=k*(.74+.04*cos(4.1*t)+.225*swirl);
        Pip.seed(g,x,y,z,t,-.23+.24*sin(3.41*t)-.19*follow);
    }

    function kite(g,x,y,k,t) {
        put(g,x,y,k,-.09);
        const a=sin(t*4.8),b=sin(t*4.8-.54);
        const line='#396176';
        draw(g,`M-12 0 Q-9 ${-33*a} -37 ${-39*b} Q-12 ${-43*a} 10 -7 L12 1Z`,
            ramp(g,-11,-32,-11,11,'#fffbdd','#c2e3db','#88b7c1'),line,1.08);
        draw(g,'M36 -1 Q21 6 6 6 Q-25 16 -45 15 L-23 4 L-36 1 Q-16 0 2 -6 Q22 -11 36 -1Z',
            ramp(g,0,-6,0,9,'#fffbdd','#ffedbe','#fff6db'),line,1);
        draw(g,'M-23 4 Q3 -4 17 -4 Q8 2 -23 4','#abbfc3');
        stroke(g,'M2 5 Q18 1 32 -1','#ffffef',1.8);
        draw(g,`M10 -2 Q-6 ${37*a} -48 ${22*b} Q-28 ${19*a} -12 1`,
            ramp(g,0,-29,-6,24,'#fcfbdc','#f5f3d9','#c5dcdb'),line,1.13);
        stroke(g,`M4 0 Q-10 ${30*a} -40 ${21*b}`,'#fffcdd',1.4);
        spot(g,23,-2,2.1,1.6,'#214556');
        spot(g,23.6,-2.46,.65,.6,'#fffceb');
        stroke(g,`M-23 7 Q-56 ${22+5*b} -95 ${19+7*b}`,'#fbf8dc',1.6);
        g.restore();
    }
    function frame(g,t,env){
        g.lineCap='round';g.lineJoin='round';
        const b=run(t),cam=camera(t,b);
        const u=t-12.5, rise=s(6.51,12.58,t);
        Air.sky(g,t,cam.slide,rise);
        if(t<12.6)Valley.hills(g,t,travel(t)+t*18,715*rise);
        for(let i=0;i<11;i++) {
            const x=973+i*58+34*u+10*sin(t+i);
            const y=314-9*u+43*sin(i*3)+9*cos(t+i);
            alpha(g,s(10.5,14.6,t),()=>kite(g,x,y,.20+.26*abs(sin(i*16)),t+i*.35));
        }
        put(g,cam.ox,cam.oy,cam.zoom,cam.rot);g.translate(-cam.x,-cam.y);
        const open=(s(10.18,10.96,t)-.19*bell(10.96,11.56,t))*(1-.98*bell(19.08,19.65,t));
        const gaze=68-128*s(11.04,11.72,t)+76*s(12.37,14.26,t);
        Carrier.whale(g,t,cam.zoom,cam.x,open,gaze);
        put(g,Ridge.origin,300,Ridge.k);
        Ridge.meadow(g,t,cam.x,cam.zoom,false,b.q,b.lift);
        Ridge.shadow(g,b.q,Ridge.ground(b.q),b.slope,b.lift);
        put(g,b.q,(b.y-300)/Ridge.k,1,b.slope);
        Pip.animal(g,0,0,1,t,b.act);
        g.restore();
        scatter(g,t);
        Ridge.meadow(g,t,cam.x,cam.zoom,true,b.q,b.lift);
        underTree(g,t,b);
        g.restore();
        Carrier.flow(g,t,cam.zoom,cam.x);
        kernel(g,t,b);
        blossom(g,t,cam);
        g.restore();
        if(t>11.8)Air.low(g,t);
        for(let i=0;i<8;i++){
            const f=u-4.1-.282*i;
            if(f<=0)continue;
            const x=177*f+9*f*f-68,y=916-48*f-2.65*f*f+49*sin(i*34)+25*sin(t*1.9+i)+128*s(3.43,6.12,f);
            kite(g,x,y,.74+.68*abs(cos(i*1.45)),t+i*.27);
        }
        drift(g,t,cam);
        glow(g,1400,-120,980,'#fffada22');
        glow(g,1490,82,540,'#fff6bb1a');
        Gouache.finish(g);
    }
    // A short exposure for the fast parts of the track. Each sample
    // reevaluates geometry, contacts, water and occlusion at its own time.
    // The preview uses a single time sample to keep scrubbing responsive.
    let layer=null;
    function expose(g,t,env) {
        const amount=max(s(4.41,4.98,t)*(1-s(9.78,10.43,t)),s(11.9,13.42,t)*(1-s(16.55,17.87,t)));
        if(!amount||env.k<1)return frame(g,t,env);
        const W=g.canvas.width,H=g.canvas.height;
        if(!layer||layer.width!==W||layer.height!==H) {
            layer=document.createElement('canvas');
            layer.width=W;layer.height=H;
        }
        const c=layer.getContext('2d');
        g.save();g.resetTransform();
        for(let i=0;i<4;i++){
            const offset=(i-1.5)*.064*amount;
            c.save();c.resetTransform();c.clearRect(0,0,W,H);c.scale(env.k,env.k);
            frame(c,t+offset/env.fps,env);
            c.restore();
            g.globalAlpha=1/(i+1);g.drawImage(layer,0,0);
        }
        g.restore();
    }
    return {frame,expose,run,camera};
})();
