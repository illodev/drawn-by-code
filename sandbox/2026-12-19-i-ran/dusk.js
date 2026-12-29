// The last light over the port. The sun, the break in the hills and
// the glitter path share an azimuth. Night comes across the same sky.
const Dusk=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const rose=[[63,62,107],[115,90,134],[166,107,137],[218,133,132],[255,186,133],[255,238,172]];
    const blue=[[20,24,57],[28,38,77],[41,55,104],[50,84,144],[72,130,165],[142,216,216]];
    function bank(g,t,h,twilight,pan){
        put(g,0,h,1,0,.69);
        g.translate(-pan-8*t,-579);
        for(const [name,pal,amount] of [['copper',rose,1],['midnight',blue,twilight]]){
            if(amount<.001)continue;
            alpha(g,amount,()=>plate('cloud '+name,-335,-180,2350,990,1,c=>LevantSky.banks(c,pal)).draw(g));
        }
        g.restore();
    }
    function starfield(g,t,n){
        const r=rnd('southern summer');
        alpha(g,n,()=>{
            for(let j=0;j<1470;j++){
                const x=r()*1600,y=r()**1.33*711;
                const z=.2+1.6*r()**5,twinkle=.72+.27*sin(t*3.1+27*j);
                E(g,x,y,z*twinkle,z*twinkle,j%5?'#c3eeffe0':'#ffeba4');
                if(j%79===0)Harbour.gold(g,x,y,2+6*twinkle);
            }
        });
    }
    // Project the lower hem of the aurora as a folded sheet. The
    // brightest columns are nearly edge on. Ribbons drift independently.
    function curtains(g,t,strength){
        if(strength<=0)return;
        g.save();g.globalCompositeOperation='screen';
        const opacity=g.globalAlpha*strength;
        for(let band=0;band<3;band++){
            const wide=band===0,dir=band===1?-1:1;
            const key=band*6.79+.33*t;
            const lift=128*(1-strength);
            const rays=wide?1310:940;
            const paint=R(g,0,0,0,1,[0,'#83ffce00'],[.11,band===1?'#52ebff':'#83ffdb'],
                [.18,wide?'#3dee9f':'#55e4d7'],[.43,band===1?'#2d6fde':'#279f9c'],[.72,'#b043d755'],[1,'#482acc00']);
            const haze=R(g,0,-.17,0,.33,[0,'#71e7d500'],[.36,'#51dbcd60'],[.55,'#8bd29b99'],[1,'#22efe200']);
            for(let j=0;j<rays;j++){
                const a=j/rays,b=a*7+key;
                const wave=sin(b*1.2-.84*t);
                const x=dir*(a-.5)*2080+770+156*sin(11*a+key)+47*sin(24*a+key+.2*wave);
                const y=(wide?334:band===1?202:78)-lift+97*wave-62*cos(a*8+key*.4)+48*sin(b*2.35-key)-56*sin(17*a+key);
                const z=.56+.25*noise(a*41,band*12+t*.28)+.28*sin(7*a+.5*t+band);
                const height=wide?395+104*wave:245+72*cos(b);
                const angle=(820-x)*.00041-.12;
                g.save();g.translate(x,y);
                g.transform(1,0,angle*height,-height,0,0);
                g.globalAlpha=opacity*(wide?.205:.118)*z*(.66+.86*noise(a*249+key,band*24));
                B(g,-3,-.17,6.6,1.14,paint);
                g.globalAlpha=opacity*(wide?.047:.025)*z;
                B(g,-11,-.18,22,.53,haze);
                g.restore();
            }
        }
        g.restore();
    }
    function sky(g,t,h,pan,sun,night,aurora=0,lift=0){
        B(g,0,0,1600,h+8,R(g,0,0,0,h,[0,'#324689'],[.38,'#947bb0'],[.66,'#fd9391'],[.88,'#ffb363'],[1,'#ffe395']));
        alpha(g,night,()=>B(g,0,0,1600,h+8,R(g,0,0,0,h,'#090f30','#142453','#284785','#3285a1','#b7b2c5')));
        // The stars travel with the tilt. Extend the sky above the
        // original horizon with another fold of the northern lights.
        g.save();
        if(lift)g.translate(0,lift);
        starfield(g,t,night*night);
        curtains(g,t,aurora);
        if(lift){
            put(g,1600,-711,-1,0,1);
            starfield(g,t+9,night*night);
            curtains(g,t+6,aurora*s(0,351,lift));
            if(lift>700){g.translate(0,-711);starfield(g,t+11,night*night)}
            g.restore();
        }
        g.restore();
        const sy=h-96+130*night;
        alpha(g,1-night,()=>{
            glow(g,sun,sy,458,'#ff9b477e');glow(g,sun,sy,219,'#ffce619c');
            E(g,sun,sy,60,60,'#ffefac');E(g,sun,sy,57,57,'#fffcdd');
        });
        bank(g,t,h,night,pan);
        const r=rnd('streaks');
        for(let i=0;i<195;i++){
            const x=(r()*2080+2900-18*t-pan)%2080-233,y=h-10-204*r()**2;
            dab(g,x,y,8+r()**3*168,.4+3*r(),night>.96?'#d9bce615':'#ffe99a26',-.002);
        }
        alpha(g,1-night,()=>glow(g,sun,sy,345,'#ffb655ac'));
    }
    function horizon(g,t,h,pan,sun,night,aurora,lift=0){
        sky(g,t,h,pan,sun,night,aurora,lift);
        const r=rnd('last headland');
        for(let i=0;i<3;i++){
            let path=`M-3 ${h}`;
            for(let x=-3;x<=1610;x+=5){
                const d=x+pan*(.54+i*.32),slope=.15+min(1,abs(sun-x)/689);
                const y=h-slope*(44+39*cos(d*.006-.71*i)+81*fbm(d*.0032,13*i)+14*noise(d*.054,i))*(1-i*.222);
                path+=`L${x} ${min(y,h)}`;
            }
            D(g,path+`V${h+4}H-3Z`,['#896a91','#6b537d','#51456b'][i]);
            alpha(g,night,()=>D(g,path+`V${h+4}H-3Z`,['#374a7b','#233961','#172649'][i]));
        }
        for(let i=0;i<430;i++){
            const x=r()*1600-pan*.06,y=h-8*r();
            E(g,x,y,r()*2.9,r()*1.25,'#ffcf83');
        }
        B(g,0,h,1600,905-h,R(g,0,h,0,900,'#e5a181','#9b6b89','#554471','#255575'));
        alpha(g,night,()=>B(g,0,h,1600,905-h,R(g,0,h,0,900,'#23577c','#18375b','#12234d','#111c40')));
        const fire=1-night;
        for(let i=0;i<2744;i++){
            const d=r()**1.69,y=h+(908-h)*d,m=.28+d;
            const x=r()*1836-118+12*m*sin(t*1.84+i*.41)-pan*.15;
            const phase=cos(2.6*t+4*i);
            const w=(8+43*r()**2+4*phase)*m;
            dab(g,x,y,w,.47+r()*2.9*m,i%2?'#fdf4d433':'#0b214566',phase*.055);
            const extent=12+151*d+61*r(),spec=fire*s(0,42,extent-abs(x-sun))*(.27+.63*r()),thick=.47+3*m*r();
            if(spec>.001){
                g.save();g.globalAlpha*=spec;
                dab(g,x,y,w,thick,i%3?'#ffc579':'#fff9c9',.04*phase);g.restore();
            }
            if(aurora){
                const a=aurora*(.52+.47*sin(x*.016+t*.71+.74*sin(y*.14)))**3;
                g.save();g.globalAlpha*=a*.58;
                dab(g,x,y,w*1.8,m*3,'#52d5bf',phase*.03);g.restore();
            }
        }
    }
    function flecks(g,t,n=55){
        const r=rnd('fireflies');
        for(let i=0;i<n;i++){
            const x=(r()*1970+2010-70*t+32*sin(t*2+i))%1970-145,y=r()*964-70+42*sin(1.7*t+i);
            const a=.5+.5*cos(i*27+t*3.2);
            if(i%4)E(g,x,y,.3+1.9*a,1.4*a+.1,'#fff6aae1');
            else Harbour.gold(g,x,y,.1+7*a**4);
        }
    }
    return {sky,horizon,curtains,flecks};
})();
