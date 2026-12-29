// The last envelope on the scale. Both missing petals stay missing
// all the way to the coast. The first is on the pier, the second in the air.
const Homeward=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {lamp,motes,porthole}=Postern;
    function letter(g,t,x,y,k,tilt,fly={}){
        const a=fly.phase??(t*11.37+.97*sin(t*3.3));
        const l=fly.left??.96+.04*cos(4.31*t),r=fly.right??.94+.06*sin(4.76*t);
        const pitch=fly.pitch??.067*sin(a*.51);
        Mail.letter(g,t,x,y,k,tilt,.5*(l+r),0,{
            phase:a,left:l,right:r,pitch,depth:fly.depth,curl:fly.curl,stow:!!fly.depth,yaw:fly.yaw??.962+.029*cos(t*3.48),
            foreshorten:fly.h??.95+.03*sin(.53*a),
            flower:(c,v)=>Reply.daisy(c,v,1,()=>{})
        });
    }
    function lift(n){
        const t=n/24,air=max(0,n-14)/24;
        const left=s(2,20,n),right=s(4,22,n);
        const take=s(14,32,n),hang=s(26,52,n);
        const thrust=max(0,n-42)/35;
        const spring=Balance.response(72+24*air);
        const height=29-spring.height,angle=1.68-3.53*spring.turn;
        const phase=1.32+12.1*air+.54*sin(air*3.9);
        const x=17*left-112*hang+1266*thrust**2.23+19*sin(4*t)*take;
        const y=-415-279*take-64*hang+45*take*sin(phase-.83)-84*thrust-77*sin(take*PI);
        const h=.26+.694*s(13,30,n);
        return {height,angle,x,y,h,left,right,phase,
            depth:1,curl:1.9+3.5*sin(PI*take),yaw:.975,
            tilt:-.03+.104*left-.215*hang+.337*thrust+.094*take*cos(4*t),
            k:2.77-.92*take+.62*thrust,pitch:.052*take*sin(t*4.8)};
    }
    function tray(g,t,u){
        const n=t*24,m=lift(n),rise=s(.04,.77,u);
        const X=854-221*s(.23,1.05,u),Y=1066+136*s(12,27,n)-92*s(34,63,n),K=1.414-.497*rise;
        B(g,0,0,1600,900,'#321c2a');
        Balance.shelves(g,-136-92*u,-327+184*rise,1.27);
        B(g,0,0,1600,900,R(g,0,22,1573,663,'#2c10328f','#5b252b78','#ffae5663'));
        put(g,-96*u,891+113*rise);
        Balance.parcels(g);lamp(g,1521-104*u,63,1.51,t+24,.41+.51*rise);g.restore();
        Balance.scales(g,500,X,Y,K,m);
        put(g,X,Y,K);
        Balance.contact(g,m,m.height);
        letter(g,t,m.x,m.y,m.k,m.tilt,m);
        g.restore();
        glow(g,1343,141,876,'#ffb95743');
        const hot=1-s(.01,.63,t);
        alpha(g,hot,()=>{glow(g,1110,357,517,'#ffce658b');glow(g,1101,342,216,'#fff093c2')});
        motes(g,t+52,1.35);
    }
    // A small advance as at the postbox. This time Vera lets it go.
    function glance(t){
        const start=s(.04,.61,t),check=s(.67,1.64,t),watch=s(.29,.64,t);
        const high=s(.44,.97,t),blink=Harbour.blink(t,1.35);
        const release=s(1.47,2.52,t),turn=s(2.4,3.54,t);
        return {x:543+151*start-88*check+18*release-31*turn,
            y:397+47*start-58*high+21*release+8*sin(3.47*t),
            tilt:.028+.085*start-.286*high+.119*release+.147*turn,
            look:-.28+1.12*watch-.27*high-.84*turn,side:.67+.34*watch-.53*turn,
            smile:.17-.13*watch+.57*release,open:blink*(1-.12*release),
            turn:.036+.116*turn,wind:.69+.32*start-.39*release,
            breath:.16+.432*start-.57*release,brow:.36+1.37*watch-2.37*release,
            sweep:.14*sin(t*5.18)+.6*start-.62*check};
    }
    function wait(g,t,u){
        const x=1239-122*u;
        Delivery.chartRoom(g,-1145-55*u,-416,1.23);
        B(g,0,0,1600,900,R(g,131,0,1212,372,'#191537aa','#451e315f','#ffac5559'));
        put(g,x,399,1.73);g.beginPath();g.arc(0,0,292,0,tau);g.clip();
        g.setTransform(g.canvas.width/1600,0,0,g.canvas.height/900,0,0);
        const sun=Daybreak.sky(g,t,328*u,-54*u,1348,281,.23);
        Daybreak.cumulus(g,1324-101*u,673-54*u,.794,1,-1);
        Daybreak.light(g,...sun,.55);
        g.restore();
        put(g,x,399,1.73);porthole(g,1);g.restore();
        const p=glance(t);
        Delivery.traveller(g,t+26,u,p,4.28+.32*u,1.42);
        glow(g,1347,266,733,'#ffbd5761');
        glow(g,1589,67,892,'#ffeb881e');
        motes(g,t+55,1.42);
        const v=t/1.39;
        if(v<1.17){
            const x=88+2197*v-129*sin(PI*v);
            const y=818-687*s(-.18,.98,v)+33*sin(11*t);
            const k=3.04-1.96*s(-.04,.91,v);
            alpha(g,.19*s(.015,.23,v)*(1-s(.47,.67,v)),()=>{
                put(g,x-114,y+36,k,-.29,k*.54);
                glow(g,0,0,189,'#301d35');g.restore();
            });
            letter(g,t+3.29,x,y,k,-.13-.294*sin(v*4.82));
        }
    }
    // The following two views share the same eye lines, first through
    // the actual brass rim and later through the moving surface of the pool.
    function company(t){
        const look=s(.16,.68,t),turn=s(.38,1.32,t),smile=s(.81,1.86,t);
        const reply=s(1.41,2.6,t),rest=s(2.1,3.43,t);
        return {
            vera:{x:515+46*turn+43*reply,y:406+9*sin(t*3.5)-19*turn+18*rest,
                tilt:-.181+.116*turn+.17*rest,turn:.103-.068*turn,
                smile:.55+.16*reply,breath:.09-.071*reply,open:Harbour.blink(t,1.86)*(1-.11*rest),
                look:.67-.5*look-.16*reply,side:.86+.15*look,wind:.73+.12*sin(2.9*t),
                sweep:.12*cos(5.1*t),brow:.26-.77*rest},
            mara:{x:1085-45*smile-73*rest,y:367+16*turn+5*sin(2.6*t+.2)+17*rest,
                look:.13-.91*s(.04,.45,t),smile:.3+.39*smile,
                tilt:.081-.12*turn-.135*reply,eyes:-.83+2.36*look,
                nod:.25*sin(smile*PI),open:Harbour.blink(t,1.21),
                turn:.04-.44*turn,voice:.02+.092*sin(smile*PI)}
        };
    }
    function pair(g,t,u){
        const {vera:p,mara:m}=company(t);
        Keeper(g,m.x,m.y,1.946,50+t,m.smile,m.look,m.tilt,m.open,m.nod,m.turn,m.voice,
            {eyes:m.eyes,slope:.009*sin(t*2.7),sun:.58});
        Delivery.traveller(g,t+31,u,p,3.59,1.24);
    }
    function window(g,t,u){
        const x=818-44*u,y=442+11*u,k=2.65-.67*s(-.17,1.15,u);
        B(g,0,0,1600,900,'#432634');
        put(g,x,y,k);
        plate('striped wall',-1366,-1017,2591,1996,.98,Postern.stone).draw(g);
        B(g,-540,-438,1024,891,R(g,-315,12,399,-88,'#f5966753','#ffcc6945','#80293519'));
        g.restore();
        g.save();g.beginPath();g.arc(x,y,291*k,0,tau);g.clip();
        Delivery.chartRoom(g,-974+89*u,-418+49*u,1.31);
        B(g,0,0,1600,900,R(g,0,0,1600,801,'#502532b2','#35192b7a','#ad442d8b'));
        glow(g,897,608,879,'#ffc3477b');
        const z=1.21-.24*s(-.16,1.22,u);
        put(g,x,y,z);g.translate(-792,-432);pair(g,t,u);g.restore();
        glow(g,1012,212,659,'#ffbf642b');
        motes(g,t+53,1.03);
        g.restore();
        put(g,x,y,k);porthole(g);g.restore();
        glow(g,-34,61,742,'#ffdb6b69');glow(g,1531,757,513,'#ff9b4847');
        for(let i=0;i<5;i++){
            const v=t*.55-.38*i+.4;
            if(v<0||v>1)continue;
            put(g,1810-v*2170,813+57*sin(9*v+i)+51*i,1.29+i*.28,12*v,.57+.31*cos(9*v));
            Reply.petal(g,1.44,.2,i%3);g.restore();
        }
    }
    return {letter,lift,tray,glance,wait,company,pair,window};
})();
