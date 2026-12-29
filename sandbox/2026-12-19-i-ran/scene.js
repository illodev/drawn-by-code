// Correo de levante · 38.625–304.284 s of the local recording.
// Positions on the road and the close-up share a global stride counter across the cut.
function makeLevant(){
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble,finish}=Gouache;
    const letter=Mail.letter;
    function open(g,t,u){
        Coast.sea(g,t,404,23*t);
        Coast.village(g,-118-27*t,452,1.14);
        put(g,41+49*t,7,1+.019*t);
        Mail.postbox(g);
        const f=t*24,left=s(11,19.5,f),right=s(13,21,f),wings=.5*(left+right);
        const rise=s(20,33.5,f),glide=s(29,56,f),drift=max(0,(f-23)/36);
        const phase=1.57+max(-2.51,f-20.5)*.47+.18*sin((f-20.5)*.31);
        const lift=s(20,25,f),tension=s(9,17,f)*(1-s(17,21,f));
        const x=630-24*rise+134*glide+901*drift**2;
        const y=390-5*tension-137*rise-87*glide+lift*(21*sin(phase-.91)+6*sin(phase*1.6));
        const tilt=-.024+.036*tension+.028*sin(phase-.4)*wings-.18*glide-.066*rise;
        const pitch=.079*sin(phase-.95)*wings-.092*glide;
        const yaw=1-.084*rise-.13*glide+.044*lift*cos(phase*.56);
        alpha(g,1-s(21,46,f),()=>{
            E(g,x-18,509,192-79*rise,12+9*rise,'#6b203575');
            E(g,x,505,149-82*rise,8,'#6b203589');
        });
        letter(g,t,x,y,2.13-.19*glide,tilt,wings,0,
            {phase,left,right,pitch,yaw,foreshorten:1-.142*lift-.091*wings*cos(phase-.19)});
        g.restore();Cape.pollen(g,t,-469,33);
    }
    function glance(g,t,u){
        put(g,-642,-161,1.52);
        Coast.sea(g,t,575,16*t);g.restore();
        const n=Math.round(t*24),launch=s(12,19,n);
        PortraitCel(g,cel=>Stride.portrait(cel,742+62*launch,343+64*launch,4.76,Movement.pose(n,t,'glance')));
        Cape.pollen(g,t,225,19);
    }
    function track(g,t,u,f){
        const n=f-78;
        Coast.sea(g,t,506,92*t-90);
        Cape.wire(g,n-13);
        Cape.road(g,n,t);
        Cape.dust(g,n,false);
        const o=Movement.pose(n,t,'track');
        Stride.body(g,680+o.x,773,1,o);
        const pass=s(20,33,n)*(1-s(35,47,n));
        const x=mix(1178+94*sin(t*2.7)+112*s(2,3.26,t),1172,pass)+42*s(34,38,n)*(1-s(38,45,n));
        letter(g,t,x,mix(283+76*sin(4*t)-67*s(1,2.75,t),279,pass),.67+.1*cos(t*3),-.22+.27*cos(4*t));
        Cape.verge(g,n);
        Cape.pollen(g,t,790,37);
    }
    function step(g,t,u,f){
        const n=f-78;
        Coast.sea(g,t,88,117*t);
        Cape.road(g,n,t,true);
        Cape.dust(g,n,true);
        Stride.body(g,800+3.17*Movement.roadX(n),660,3.17,Movement.pose(n,t,'track'));
        Cape.pollen(g,t,1435,29);
    }
    function follow(g,t,u,f){
        const n=f-78,up=s(1.14,2.35,t);
        put(g,-143,-205,1.33);
        Coast.sea(g,t,612+186*up,-140+133*t);g.restore();
        const o=Movement.pose(n,n/24,'close');
        const bob=.62*(o.head[1]+528);
        // The small letters climb out of the bay behind her. They
        // travel from below the frame to the same patch of sky.
        const v=(f-195)/78;
        for(const [a,ox,oy,k,dx,dy] of [[3,452,1047,.48,720,945],
            [2,699,888,.65,792,678],[1,1157,407,1.05,644,527]]){
            letter(g,t,ox+dx*v,oy-dy*v+32*sin(8*v+2*a),k*(1-.32*v),
                -.34+.19*sin(4*t+a),1,a);
        }
        PortraitCel(g,cel=>Stride.portrait(cel,643-79*up+9*sin(o.near*tau/14),381+46*up+bob,4.65+.12*u,o));
        Cape.pollen(g,t,1122,41);
    }
    function flock(g,t,u){
        LevantSky(g,t,-103,1093);
        for(let i=8;i>=1;i--){
            const v=u-i*.059;
            letter(g,t,25+v*1350+114*sin(i*8),689-v*442+140*sin(i+v*6),.33+i*.04,-.41+.38*sin(7*t+i),1,i);
        }
        const x=252+u*817,y=607-375*u+92*sin(t*5)-229*s(.72,1,u);
        letter(g,t,x,y,2.16-1.34*u,-.37+.22*cos(t*5)-.38*s(.68,.98,u));
        Cape.pollen(g,t,247,24);
    }
    function end(g,t,u,f){
        const n=f-311,z=1-s(.54,4.35,t),x=Movement.slope(n);
        // Keep the bottom of the meadow in frame as we follow the mail above the cape.
        const zoom=.94*z;
        put(g,-zoom*(.51*x-47),-811*zoom,1+zoom);
        Coast.sea(g,t,749,15*t);
        const ix=1078+230*z-t*13,iy=402+9*cos(t*1.03),size=.718+.006*t;
        Coast.island(g,t,ix,iy,size);
        Cape.meadow(g,t,false);
        const y=Movement.trail(x);
        const o=Movement.pose(n,t,'hill');
        Stride.body(g,x,y,Movement.scale,o);
        Cape.vergeOfTrail(g,n,o);
        Cape.meadow(g,t,true);
        const r=rnd(61);
        for(let i=0;i<31;i++){
            const start=-.35+i*.184,span=3.25+2*r(),v=(t-start)/span;
            const y0=386+r()*224,drift=r()*118,scale=.12+r()*.29;
            if(v<0||v>1)continue;
            const a0=(ix+131)*v-104*(1-v);
            const b0=mix(y0,iy-98,v)+sin(PI*v)*(-106+drift+59*sin(v*10+i));
            letter(g,t,a0,b0,scale*(1-v)**.8,-.4+.22*cos(v*10+i),1,i);
        }
        Cape.pollen(g,t,36,49);g.restore();
    }
    return [open,glance,track,step,follow,flock,end,Lantern,
        Tide.shore,Tide.look,Tide.pool,Tide.pair,Tide.keeper,Tide.reply,Tide.dip,Tide.rings,
        Harbour.lift,Harbour.wall,Harbour.wall,Harbour.linen,
        Florist.street,Florist.sill,Florist.panes,Florist.glass,Florist.glass,Florist.pail,
        Tram.pass,Tram.pass,Evening.roofs,Evening.stop,Evening.gaze,Evening.shadow,
        Beacon.optics,Beacon.balcony,Evening.lights,Evening.lights,
        Shoal.below,Shoal.leap,Reply.look,Reply.crossing,Reply.fold,Reply.visit,
        Jetty.petal,Jetty.lamps,Jetty.lamps,
        Current.cloud,Current.cloud,Current.eye,Current.look,
        Pier.push,Pier.chase,Pier.wind,Pier.scale,Pier.edge,Pier.air,
        Heights.falls,Heights.lane,Chimes.ring,Chimes.mara,Heights.sweep,
        Orchard.open,Orchard.wind,Orchard.arrive,Orchard.drift,Orchard.eyes,Orchard.home,
        Postern.approach,Postern.inside,Balance.touch,Balance.needle,
        Delivery.awake,Delivery.keeper,Delivery.vera,Delivery.release,Delivery.meet,
        Route.notice,Route.line,Daybreak.flight,Packet.signal,Packet.canvas,Packet.figure,Packet.cross,Route.both,Packet.fleet,
        Homeward.tray,Homeward.wait,Homeward.window,Shallows.dive,Shallows.shadow,Shallows.skip,Shallows.circle,
        PostRoad.tiles,PostRoad.roof,PostRoad.slot,Afterword.bloom];
}
const cuts=[[0,'The postbox'],[59,'Vera looks up'],[78,'The chase'],
    [156,'Dust'],[195,'An updraught'],[273,'A flock of letters'],[311,'A moving address'],
    [467,'The lantern'],[545,'Low water'],[584,'The light below'],
    [623,'A pool in the rocks'],[700,'A second reflection'],[779,'The keeper'],
    [837,'Recognition'],[876,'One step'],[896,'Only the sky'],
    [935,'Dry wings'],[974,'A change of heart'],[1013,'Back along the sea wall'],
    [1091,'Wash day'],[1130,'The flower street'],[1209,'The shop cat'],
    [1267,'Between the panes'],[1326,'The flower shop'],[1405,'A glimpse'],
    [1444,'Water for the flowers'],[1523,'The harbour line'],[1562,'The viaduct'],
    [1642,'Above the tiled roofs'],[1720,'The belvedere'],[1799,'In the wind'],[1877,'The shadow'],
    [1957,'The clockwork'],[2037,'On the lantern gallery'],[2116,'The northern lights'],[2195,'The answering beam'],
    [2266,'A light below the surface'],[2345,'The flying fish'],[2424,'Over the rail'],
    [2503,'A letter from the island'],[2582,'A broken seal'],[2661,'The reply'],
    [2740,'One petal'],[2779,'The first lamp'],[2819,'The way out'],
    [2898,'A moving cloud'],[2977,'The great swimmer'],[3056,'A star in the eye'],[3135,'The decision'],
    [3175,'Off the mark'],[3214,'The night run'],[3293,'Lantern light'],[3373,'Two travellers'],
    [3452,'The last board'],[3492,'One step further'],
    [3558,'The hanging springs'],[3640,'The high street'],[3718,'A little bronze bird'],
    [3796,'The keeper hears'],[3875,'Across the roofs'],[3953,'The night garden'],
    [4032,'A gust of petals'],[4111,'Dry land'],[4190,'Among the flowers'],
    [4229,'Just over the hill'],[4268,'The way to the light'],
    [4320,'The open porthole'],[4399,'Into the sorting room'],[4478,'The brass tray'],
    [4557,'The weight of a letter'],[4596,'The morning post'],[4675,'A stir of wings'],
    [4755,'At the door'],[4834,'The last petal'],[4873,'On solid ground'],
    [4952,'Over her shoulder'],
    [4992,'The chart'],
    [5072,'The first light'],
    [5151,'The pennant'],
    [5230,'A sail full of wind'],
    [5309,'The figurehead'],
    [5389,'The mail packet'],
    [5468,'Together'],
    [5507,'A fair wind'],
    [5586,'The last collection'],
    [5665,'Letting go'],
    [5744,'At the round window'],
    [5823,'Through the gold'],
    [5903,'The moving shadow'],
    [5942,'Low over the waves'],
    [6022,'The two reflections'],
    [6101,'Red tiles'],
    [6141,'Special delivery'],
    [6181,'Into the slot'],
    [6222,'Two daisies']];
const filmFrames=6376;
Motion.scene({
    logical:[1600,900],fps:24,duration:filmFrames/24,
    // Least squares over 41 onsets from 41.883 to 58.093 s, local to this excerpt.
    bpm:148.186,beatOffset:.018585,
    uses:['styles/painted-fantasy/paint.js',...['sky','navigation','coast','pencil','vera','movement','footwear','stride','mail','cape','lantern','keeper','tidal','harbour','cat','florist','tram','dusk','perspective','rooftops','beacon','evening','shoal','reply','jetty','whale','current','pier','heights','chimes','orchard','postern','balance','delivery','route','daybreak','rig','keel','packet','homeward','shallows','postroad','afterword'].map(n=>'sandbox/2026-12-19-i-ran/'+n+'.js')],
    shots:cuts.map(([i,name],j)=>[i/24,(cuts[j+1]?.[0]??filmFrames)/24,name]),
    setup:makeLevant,
    draw(g,t,{state}){
        const f=Math.round(t*24),j=cuts.findLastIndex(([i])=>i<=f),start=cuts[j][0];
        g.lineCap=g.lineJoin='round';
        state[j](g,(f-start)/24,(f-start)/((cuts[j+1]?.[0]??filmFrames)-start),f);
        Gouache.finish(g);
    }
});
