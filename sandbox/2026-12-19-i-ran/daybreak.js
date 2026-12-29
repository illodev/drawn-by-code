// Dawn clouds. The horizon, middle distance and nearest wisps each
// have a fixed altitude and share the displacement of the camera.
const Daybreak=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const shades=[
        [[92,73,125],[145,101,149],[198,130,148],[249,164,135],[255,208,148],[255,247,190]],
        [[70,65,123],[108,103,158],[161,140,186],[236,175,179],[255,207,167],[255,246,199]],
        [[58,58,118],[88,86,149],[133,125,179],[193,145,179],[251,180,158],[255,222,165]]
    ];
    function cirrus(g){
        const r=rnd('mare’s tails');
        for(let i=0;i<33;i++){
            const l=r()*2210-233,m=r()*969-36,sl=-.18+.16*r(),w=r()**2;
            for(let j=0;j<396;j++){
                const v=r()-.5,x=l+v*994;
                const y=m+v*994*sl+(r()-.5)*53+14*sin(.013*x+i)+22*noise(x*.004,j*.01);
                const d=fbm(x*.005,y*.052);
                if(d>-.11)dab(g,x,y,6+87*r()**3,.5+r()*3,
                    d>.31?'#ffd9a825':'#ffcac419',sl+.028*sin(3*v));
            }
        }
        scumble(g,2,1.14);
    }
    function cumulus(g,x,y,k,p=0,flip=1,opacity=1){
        if(x-827*k>1600||x+827*k<0||y-417*k>900||y+417*k<0)return;
        put(g,x,y,k*flip,0,k);
        alpha(g,opacity,()=>plate('east wind '+p,-817,-426,1634,852,1,c=>{
            const h=[
                [[489,438,153,.82],[716,406,188,.84],[806,271,123,.71],[984,336,113,.91],
                    [937,444,208,.72],[1162,462,151,.63],[335,508,152,.52],[606,535,239,.58]],
                [[530,441,148,.84],[697,277,113,1.07],[809,427,207,1.12],[1001,179,93,.83],
                    [981,348,163,.97],[1178,434,136,.86],[1283,563,110,.51],[465,565,222,.53],[807,579,232,.62]],
                [[443,380,142,.61],[639,413,183,.71],[962,469,194,.72],[872,362,97,.77],
                    [774,390,128,.71],[1126,380,129,.78],[1274,482,103,.48],[588,531,190,.67]]
            ][p];
            LevantSky.banks(c,shades[p],[...h,[288,505,87,.43],[181,546,74,.32],
                [1379,546,69,.45],[1465,570,64,.28],[1246,508,126,.38],[1027,561,179,.53],
                [521,309,62,.68],[424,417,91,.56],[341,456,35,.67]]);
        }).draw(g));
        g.restore();
    }
    function sky(g,t,dx=0,dy=0,sx=1123,sy=411,blue=0){
        const sun=sx-.022*dx,y=sy+dy;
        B(g,0,0,1600,900,R(g,0,y-546,42,y+483,[0,'#1a3168'],[.19,'#485d9a'],[.38,'#b67bb2'],
            [.49,'#ff9b83'],[.61,'#ffcb71'],[.82,'#ee9670'],[1,'#945482']));
        if(blue)alpha(g,blue,()=>B(g,0,0,1600,900,R(g,0,0,0,900,'#113966','#5387bd','#efa4a2','#ffc782')));
        put(g,(-dx-7*t)*.085,dy*.54);
        plate('thread clouds',-387,-322,2426,1472,.94,cirrus).draw(g);g.restore();
        glow(g,sun,y,795,'#ff8b38ae');glow(g,sun,y,387,'#ffdb5ae5');
        E(g,sun,y,78,78,'#fff6b8');E(g,sun,y,74,74,'#fffde4');
        const r=rnd(733);
        for(let j=0;j<15;j++){
            const x=j*240-446-.115*dx-4*t;
            cumulus(g,x,y+165+74*r(),.36+.32*r(),0,j%3?1:-1,.68);
        }
        B(g,0,0,1600,900,R(g,0,y,0,y+667,'#ffb56a00','#ffca87a9','#ad587b'));
        const q=rnd(632);
        for(let i=0;i<258;i++){
            const h=y+27+(q()-.5)*307;
            dab(g,2292*q()-389-.11*dx-13*t,h,q()**3*171,1+2*q(),i%3?'#fff39d2a':'#ffd48129',-.028);
        }
        glow(g,sun,y,471,'#ffe67665');glow(g,sun,y,191,'#ffffbc77');
        return [sun,y];
    }
    function light(g,x,y,intensity=1){
        alpha(g,intensity,()=>{
            g.globalCompositeOperation='screen';
            for(let j=0;j<14;j++){
                const a=j*1.613+1.83;
                put(g,x,y,1,a);
                D(g,`M0 0L1791 -20L1805 ${23+99*sin(j)**4}Z`,R(g,0,0,1700,0,'#ffac4127','#ff891d00'));
                g.restore();
            }
            glow(g,x,y,665,'#ff8d363f');
            glow(g,x,y,332,'#ffb23b55');
        });
    }
    function veil(g,x,y,w,a=1){
        put(g,x,y,w,-.03,w*.54);
        alpha(g,a,()=>plate('scudding spray',-600,-137,1200,277,.91,c=>{
            const r=rnd(94566);
            for(let i=0;i<4751;i++){
                const x=r()*1060-530,y=r()*216-108;
                const n=1-abs(x/537)**2-abs(y/99)**2+fbm(.009*x,.037*y);
                if(n>.23)dab(c,x,y,1+r()**3*72,r()**3*5,i%2?'#ffdab029':'#ffeeb324',.1*noise(x*.006,y*.002));
            }
            scumble(c,2,1.33);
        }).draw(g));g.restore();
    }
    function rush(g,t,k=1){
        const r=rnd('sun pollen');
        for(let j=0;j<170;j++){
            const d=.34+1.53*r(),v=(t*(.092+.18*d)*k+r()+6)%1;
            const x=1810-v*2083,y=1076*r()-88+34*sin(9*v+j);
            const c=1.61+.82*sin(14*t+j);
            if(j%13===1)Harbour.gold(g,x,y,d*c*2);
            else E(g,x,y,c*d*k*1.68,c*.71,d>1.3?'#fff8c4bc':'#ffc974ae',-.14);
        }
    }
    // A broad rising arc. Flap phases are individual, while the
    // envelope centres pass through the same stream of air.
    function post(t,j){
        const z=sin(j*3.54),scale=.279+.25*cos(j*2.88);
        const u=(t+1.31-.179*j)/2.69;
        const x=222+1677*u+139*u*u-237*t;
        const y=694-391*sin(2.24*u)-21*u+127*z+27*sin(12*u+j)+47*sin(3*t+j*.87);
        const k=(scale+.128)*(.58+u*1.28);
        return {x,y,k,u,tilt:-.52*cos(2.24*u)+.126*sin(j+t*4)};
    }
    function flight(g,t,u){
        const pan=645*u+106*u*u,dy=-57*sin(PI*u);
        const [a,b]=sky(g,t,pan,dy,1107,341);
        cumulus(g,70-.22*pan,374+dy,.97,1);
        cumulus(g,1540-.24*pan,733+dy,.81,1,-1,.89);
        cumulus(g,957-.38*pan,772+dy,1.12,0,-1);
        const tw=s(.04,.98,u);
        alpha(g,.79*(1-tw),()=>{
            B(g,0,0,1600,900,R(g,0,0,0,810,'#00113bdc','#24256861','#ed27610a'));
            Dusk.curtains(g,t+9,.44*(1-u));
        });
        light(g,a,b,.65+.34*tw);
        Heights.hill(g,t,321-pan,319+dy,.57,.53*(1-tw),-.031+.41*u);
        cumulus(g,967-pan,798+dy,.753,1,-1);
        cumulus(g,1173-pan,814+dy,.64,0);
        glow(g,93-pan,170,531,'#5b77ae42');
        for(let j=0;j<19;j++){
            const {x,y,k,u:v,tilt}=post(t,j);
            if(v<0||x<-290||x>1860)continue;
            alpha(g,s(0,.15,v),()=>Mail.letter(g,t,x,y,k,tilt,1,1.52*j));
        }
        for(const [x,y,k] of [[1212,878,1.04],[1975,961,.91],[252,1038,1.5]])
            cumulus(g,x-1.11*pan,y+dy,k,2);
        light(g,a,b,.45);
        rush(g,t,.66);
        alpha(g,1-s(0,.49,t),()=>glow(g,a,b,673,'#ffe889ee'));
    }
    return {sky,light,cumulus,veil,rush,flight,post};
})();
