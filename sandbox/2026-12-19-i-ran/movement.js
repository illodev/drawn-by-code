// A shared exposure sheet for the track, shoe insert, portrait and hill.
// Lengths are expressed in the 1600 x 900 stage. The foot lands on the heel,
// loads the ball and rolls off the toe. In flight the thigh leads the shin.
const Movement=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp}=Gouache;
    const stride=61, thigh=147, shin=147,rad=PI/180;
    // Cubic poses ease into both sides of each extremum. Angles are in
    // degrees here so the silhouette can be tuned directly on the sheet.
    function curve(keys,u,loop=false){
        const n=keys.length-1, i=Math.min(n-1,Math.floor(u)),t=u-i;
        const a=keys[i-1]??keys[loop?n-1:0], b=keys[i], c=keys[i+1], d=keys[i+2]??keys[loop?1:n];
        return b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]
            +t*(3*(v-c[j])+d[j]-a[j]))));
    }
    const sleeves=[
        [58,-20],[54,-26],[38,-44],[18,-70],[-3,-96],[-18,-116],[-26,-127],
        [-29,-132],[-24,-128],[-12,-115],[5,-95],[26,-68],[43,-42],[55,-26],[58,-20]
    ];
    // The reach is one gesture. Lead with the elbow, let the hand
    // unfurl, miss, then pull the elbow back before the wrist drops.
    // Upper arm and forearm angles for right then left, local frames 25–47.
    const catchKeys=[
        [-1,-115,9,-75],[23,-86,-11,-101],[41,-59,-21,-117],[51,-43,-21,-124],
        [49,-43,-11,-118],[33,-61,5,-100],[6,-89,29,-72],[-30,-108,54,-34],
        [-64,-116,77,11],[-86,-116,91,51],[-94,-114,96,72],[-97,-113,98,76],
        [-96,-111,97,74],[-88,-110,94,67],[-72,-113,87,51],[-49,-115,74,25],
        [-24,-111,52,-6],[5,-96,25,-49],[42,-60,-5,-101],[72,-26,-25,-130],
        [76,-12,-30,-140],[58,-28,-18,-130],[31,-56,-1,-112]
    ];
    const step=(p,a,l)=>[p[0]-sin(a)*l,p[1]+cos(a)*l];
    const phaseOf=f=>((f%14)+14)%14;
    // Shoe space starts at the ankle. The sole compresses under load and
    // hinges at the ball. The heel rises before the toe lets go.
    const ball=39;
    const stance=[[-.105,-.105,.18],[0,0,1],[.045,0,.91],[.275,0,.70],
                  [.644,.12,.43],[1.02,.405,.16]];
    function interp(keys,t){
        const i=Math.floor(t),a=keys[i],b=keys[min(i+1,keys.length-1)];
        return a.map((v,j)=>mix(v,b[j],t-i));
    }
    const turn=(x,y,r)=>[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)];
    function outsole(shoe,x,y=0){
        const {bed,flex}=shoe;
        if(x<=ball)return [x,bed+y];
        const [u,v]=turn(x-ball,y,-flex);
        return [ball+u,bed+v];
    }
    // Coordinates of the piecewise curved tread, from heel to toe.
    const tread=[[-21,0],[ball,0],[53,-.4],[62,-2.4],[68,-6.8]];
    function support(r,front,load,origin=0,level=0,grade=0){
        const shoe={flex:r-front,load,bed:29-2.85*load};
        const [x,y]=tread[r<0?0:front<.02856?1:front<.21867?2:front<.63275?3:4];
        const [u,v]=turn(...outsole(shoe,x,y),r+grade);
        // Place the current tread point on the fixed footprint, never
        // recalculate its height from the moving centre of the pelvis.
        const [dx,dy]=turn(x,0,grade);
        const ankle=[origin+dx-u,level+dy-v,r+grade];
        return {ankle,shoe,contact:{x,y,origin,level,grade}};
    }
    function free(ankle,flex){
        return {ankle,shoe:{flex,load:0,bed:29},contact:null};
    }
    function knee(hip,ankle){
        const x=ankle[0]-hip[0],y=ankle[1]-hip[1],d=Math.hypot(x,y);
        const b=Math.sqrt(max(0,thigh**2-.25*d*d));
        return [hip[0]+x*.5+b*y/d,hip[1]+y*.5-b*x/d];
    }
    // Shoulder, elbow and wrist reverse at different times. The trailing
    // hand opens for balance while the leading hand reaches for the mail.
    function arm(phase,far,body,reach){
        const {power,shoulder,breathing,turn,settle,stretch,t,drive,effort}=body;
        const trailing=far?stretch:0,sign=far?1:-1;
        const travel=phaseOf(phase-.24*drive+(far?.17:0)+.2*sin(t*4.2));
        const w=cos((travel+.08)*PI/7);
        const dx=power*(-24*w)+(far?9:-9)*(1-power);
        const base=[shoulder[0]+dx*(1-.38*turn)+(far?13:-21)*turn,
            shoulder[1]+sign*(-4+4*turn)+6*turn+4*reach-3*trailing-5*power*sin(travel*tau/14)+breathing];
        const [upper]=curve(sleeves,travel,true);
        const [,lower]=curve(sleeves,phaseOf(travel-.34-.13*drive),true);
        const ease=far?-.18*settle:.21*settle;
        const swing=effort*(far?.909:.966)*(1-.3*turn)+.052*power*sin(3.1*t+sign);
        const rock=5*sin(5*t+sign)+3.8*drive-4.1*power*sin(.86*t+sign);
        // On a sustained run, carry the elbow behind the bag strap.
        // Leave the wrist loose and keep the hand close on the upswing.
        const pump=body.pump;
        const elbowAngle=mix(upper*swing+rock+10*(1-swing),upper*1.13+3+.52*rock,pump);
        const forearm=mix((lower+84)*swing-84+rock*.54+25*turn+(far?2:-4),
            (lower+82)*1.13-81+.32*rock+6*turn+(far?2:-2),pump);
        const cue=body.catchPose,j=far?2:0;
        const a0=mix(far?-.09:.26,elbowAngle*rad,power)+ease;
        const b0=mix(far?-.30:-.12,forearm*rad,power)-ease*.9;
        const brace=far?.59*body.shield:body.shield;
        const a=mix(mix(cue?mix(a0,cue.key[j]*rad,cue.weight):a0,far?.87:-.64-.15*body.shield,brace),far?.075:-.47,body.scoop);
        const b=mix(mix(cue?mix(b0,cue.key[j+1]*rad,cue.weight):b0,far?-.36:-2.53,brace),far?-.24:-.83,body.scoop);
        const elbow=step(base,a,105),wrist=step(elbow,b,90);
        const recoil=power*sin((travel-1.6)*tau/14)*(1-.83*(reach+trailing));
        const hand=b+recoil*(.25-.15*pump)-.08*power*cos(travel*tau/7)+.14*reach-.33*trailing+.2*settle;
        const thumbSide=far?-1:1;
        return {base,elbow,wrist,a,b,far,hand,recoil,thumbSide,
            spread:max(.15*(1-power),s(.07,.87,reach),.46*trailing),stretch:reach,
            curl:mix(.22,.6-.24*w+.065*sign+.19*pump*(.72+.28*w),power)*(1-s(.08,.92,reach))*(1-.83*trailing)};
    }
    // The path through the grass is below the visible tips. It has a
    // continuous gradient from one footprint to the next.
    const scale=.246, hill=x=>710+39*cos(.005*x)+18*sin(.009*x)+175*s(727,1152,x);
    const trail=x=>mix(hill(x)+12+1.4*sin(.046*x),677,s(591,656,x)*(1-s(689,738,x)));
    const grade=x=>Math.atan((trail(x+10)-trail(x-10))/20);
    // Each chase has its own distance curve. A failed reach costs
    // ground. On the way back she builds speed, checks her stride under
    // the awnings and drives forward once the envelope drops again.
    const roadX=n=>-129+131*s(-4,21,n)+117*s(21,37,n)-152*s(38,60,n)
        +74*s(61,82,n)-59*s(83,104,n)+61*s(105,124,n);
    const homeX=n=>n<0?-204+3.1875*max(0,n+8)**2-stride*n-13*s(-20,-14,n)*(1-s(-14,-8,n)):
        74*s(0,23,n)-91*s(22,51,n)+53*s(50,72,n)-137*s(73,98,n)+118*s(99,125,n);
    // Faster steps on the bank, same end marks for the brake.
    const climb=n=>Math.min(n*1.18,n+9);
    const pace=n=>1-s(33,63,climb(n));
    function slope(frame){
        const n=climb(frame);
        const m=clamp((n-33)/30);
        return 58+(min(33,n)+30*(m-m**3+.5*m**4))*609/48
            +3.8*s(53,63,n)*(1-s(63,73,n));
    }
    // Landing drawings in the two runs. Keep the two check steps
    // around the reach and the billowing awning longer than the burst.
    const landings=[-28,-22,-17,-11,-6,0,6,12,18,23,28,33,38,44,50,56,62,68,73,
        78,83,88,93,98,104,110,116,122,128,134,139,144,149,154,160,166,172,178,184,190,196,202,208];
    const returning=[-47,-41,-35,-29,-23,-17,-11,-6,0,6,12,18,24,31,38,45,52,59,
        65,71,77,84,91,98,105,111,117,123,129,135,142,149,156,163,170];
    const pierX=n=>n<0?homeX(n):
        86*s(0,27,n)-104*s(31,59,n)+132*s(60,91,n)-76*s(112,139,n)
        +57*s(140,167,n)-149*s(174,209,n)+97*s(211,240,n)
        -66*s(244,259,n)+116*s(262,294,n)+94*s(302,336,n)-69*s(337,369,n);
    const nightRun=[-47,-41,-35,-29,-23,-17,-11,-6,0,6,12,18,25,32,39,45,51,57,64,71,78,85,92,
        98,104,110,117,124,131,138,145,152,158,164,171,178,184,190,196,202,209,216,223,
        230,237,243,249,255,262,268,274,280,286,292,298,305,312,319,326,332,338,344,350,357,364,371,378];
    // Share the travelled distance across the shoe inserts, wide shots,
    // scenery and every planted foot. Keep the push from rest intact.
    const gain=offset=>offset===pierX?10:offset===homeX?7:0;
    function distance(n,offset){
        return n*stride+offset(n)+gain(offset)*max(0,n);
    }
    const pierDistance=n=>distance(n,pierX);
    const onGrass=[-12,-6,0,6,12,17,23,29,35,42,50];
    function footprints(times,meadow,offset=roadX){
        return times.map((f,i)=>{
            const far=i%2===1,final=meadow&&i>=times.length-2;
            const size=meadow?scale:1;
            const duration=(times[i+1]??f+7)-f;
            const running=(offset===homeX||offset===pierX)&&f>=0;
            // The gesture follows the change of pace within this run.
            const pace=stride+(offset(f+duration)-offset(f))/duration;
            const effort=(pace-stride+1)/10;
            const speed=pace+(running?gain(offset):0);
            const ahead=meadow?73:running?65+1.6*sin(.25*f)+11*effort:63+3.5*sin(f*.25)+3*effort;
            let x=final?667+(far?-9:9):meadow?slope(f)+size*ahead:distance(f,offset)+ahead;
            if((offset===homeX||offset===pierX)&&f===-6)x=-197;
            const stance=running?3:meadow?(f>=35?5:duration-3):duration-3;
            return {f,far,final,x,y:meadow?trail(x):0,grade:meadow?grade(x):0,
                effort,speed,release:final?Infinity:f+stance};
        });
    }
    const prints=footprints(onGrass,true),road=footprints(landings,false),home=footprints(returning,false,homeX);
    const pier=footprints(nightRun,false,pierX);
    const paving=prints.map(mark=>({...mark,y:0,grade:0}));
    function cycle(n,meadow,back,quay,night){
        const table=night?pier:quay?paving:meadow?prints:back?home:road;
        const i=table.findLastIndex(a=>a.f<=n);
        const first=table[i].f, span=(table[i+1]?.f??first+9)-first;
        const u=clamp((n-first)/span)*7;
        const phase=(i%2*7+u)%14;
        return {near:phase,far:phaseOf(phase+7),u,i,table,offset:night?pierX:back?homeX:roadX};
    }
    // Positions of the heel relative to the hip during recovery. The ankle
    // folds under the thigh, passes below the knee, then sweeps back to land.
    const recovery=[[-115,243,50],[-145,217,58],[-169,193,70],[-166,163,78],
        [-130,155,85],[-84,156,84],[-38,163,72],[10,181,51],[54,214,25],
        [83,232,4],[73,268,-6]];
    // Femur forward, tibia back and rotation of the shoe in degrees.
    const swing=[[-1,46,48],[-4.45,57,58],[-5,72,72],[2,83,84],[13,86,88],
        [24,77,80],[35,63,69],[44,46,51],[47.5,29,25],[42,13,4],[31,10,-5]];
    // The actively trailing thigh continues behind the hip after toe-off.
    // The heel follows it up, folds, then opens as the knee comes through.
    // Femur, shin and shoe in degrees, sampled between two fixed contacts.
    const sprint=[
        [-6,43,41],[-15,51,58],[-20,65,71],[-14,81,87],[-3,93,96],
        [12,95,93],[26,84,82],[40,65,67],[50,44,44],[53,23,22],[44,3,-2],[32,9,-6]
    ];
    const quick=[
        [-6,43,41],[-17,55,61],[-16,75,82],[-3,93,96],
        [12,90,90],[28,74,72],[42,53,51],[51,31,26],[45,9,1],[32,9,-6]
    ];
    // Uphill, drive the knee over the next rise while the toe is
    // still below it. The steeper step shortens the forward swing.
    const climbing=[
        [13,45,46],[-.5,55,61],[-14,72,76],[-6,88,89],[10,87,86],
        [25,73,71],[41,52,54],[54,31,26],[47,11,1],[32,9,-6]
    ];
    function leg(n,far,h,power,cycle,meadow){
        const {table,i}=cycle, phase=far?cycle.far:cycle.near;
        const j=table[i].far===far?i:i-1,mark=table[j],next=table[j+2];
        const size=meadow?scale:1;
        const running=table===home||table===pier;
        const center=meadow?slope(n):distance(n,cycle.offset),floor=table===prints?trail(center):0;
        const hip=[(far?3:-3)*(1-power)+power*11*cos((phase+.52)*PI/7),
            -h+power*3.1*sin((phase-.44)*PI/7)];
        function point(foot,offset){
            const duration=foot.release-foot.f;
            const roll=meadow?5:running&&foot.f>=0?4.39+.50*foot.effort:duration===2?3.58:4.48;
            const [r,b,l]=foot.final?
                interp([[-.10,-.1,.2],[0,0,1],[0,0,.77],[0,0,.58]],min(3,offset)):
                interp(stance,min(5,roll*offset/duration));
            const weight=!meadow||foot.final?1:pace(foot.f);
            return support(r*weight,b*weight,l,(foot.x-center)/size,(foot.y-floor)/size,foot.grade);
        }
        // From rest the rear leg folds and passes the planted foot.
        // No running poses are played under the standing figure.
        if((table===home||table===pier)&&n<0){
            if((far&&n<=-3)||(!far&&n<=-7)){
                const release=far?s(-6,-2,n):s(-11,-6,n);
                const x=far?-197:-291;
                const foot=support(.84*release,.277*release,.5+.28*power,x-center);
                return {hip,mid:knee(hip,foot.ankle),...foot,far,phase,mark:{x,y:0}};
            }
            if(!far){
                const [x,y,a]=curve([[-68,-49,.76],[-63,-70,.94],[-32,-84,.86],
                    [10,-99,.67],[56,-93,.41],[87,-74,.15],[81,-50,.002],[57,-31,-.105]],7+n);
                const foot=free([x,y,a],.435*(1-s(-7,-3,n)));
                return {hip,mid:knee(hip,foot.ankle),...foot,far,phase,mark};
            }
        }
        if(n<=mark.release){
            const foot=point(mark,n-mark.f);
            return {hip,mid:knee(hip,foot.ankle),...foot,far,phase,mark};
        }
        const u=(n-mark.release)/(next.f-mark.release);
        const rise=table===prints?max(0,-grade(center)):0;
        const run=meadow?pace(mark.f+7.61):1;
        const prev=point(mark,mark.release-mark.f),land=point(next,0);
        const start=prev.ankle,end=land.ankle;
        // The return swing is driven from the hip. The heel follows the
        // shank, lagging as the knee comes through. Interpolate angles so
        // that a nearly extended leg cannot flip on the last drawing.
        if(table===prints&&mark.f<29){
            const cross=table[j+1].f;
            const key=n<=cross?n-mark.release:3+6*(n-cross)/(next.f-cross);
            const [a,b,c]=curve(climbing,key);
            const lift=max(0,-next.grade);
            const short=cross-mark.f===5?13*(1-s(1,3,key)):0;
            const mid=step(hip,-rad*(a+short+lift*(12+25*s(3,7,key))),thigh);
            const shinAngle=rad*(b+lift*(6+15*s(6,9,key)));
            const ankle=[...step(mid,shinAngle,shin),rad*c-.7*lift*s(2,9,key)];
            return {hip,mid,...free(ankle,.5*(1-s(0,.29,u))+.02),far,phase,mark};
        }
        if(running&&mark.f>=0){
            // Pass the highest point in recovery at the other landing.
            // Vary the arc, but keep the time of the backsweep relative to impact.
            const cross=table[j+1].f;
            const elapsed=n-mark.release,remaining=next.f-n;
            const quickStep=n<=cross?cross-mark.f===6:next.f-cross===6;
            const key=n<=cross?elapsed:(quickStep?9:11)-remaining;
            const [a,b,c]=curve(quickStep?quick:sprint,key);
            const accent=1.36*sin(.135*mark.f+.4)+.74*sin(.51*mark.f)+(far?-.57:.57);
            const drive=.43*mark.effort+.57*next.effort;
            const opening=(accent+2.1*drive)*sin(PI*u);
            const crouch=table===home?s(70,87,mark.f+4)*(1-s(91,106,mark.f+4)):0;
            const easeOut=(1-s(1,3,elapsed))*(2.33*max(0,-mark.effort)+7.1*crouch);
            const mid=step(hip,-rad*(a+easeOut+.59*opening*(2*u-1)),thigh);
            const shinAngle=rad*(b+.8*easeOut+.59*opening+.39*accent*sin(2*PI*u));
            const ankle=[...step(mid,shinAngle,shin),rad*(c+opening)];
            return {hip,mid,...free(ankle,.486*(1-s(0,.29,u))+.02),far,phase,mark};
        }
        if(!meadow){
            // The heel flick and the length of the following stride
            // depend on the speed at the two footprints. The short
            // contact leaves one extra drawing for uncoiling the ankle.
            const bias=.5*(mark.effort+next.effort);
            const [a,b,c]=curve(swing,10*u+.061*bias*sin(PI*u));
            const early=mark.release-mark.f===2;
            const startWeight=1-s(.09,.39,u);
            const drive=sin(.143*mark.f+.6)+.45*sin(.39*mark.f);
            const highKnee=sin(PI*s(.22,1,u));
            const fold=sin(PI*s(.04,.77,u));
            const thighAngle=rad*(a+((early?12.69:.35)-mark.effort*3.1+max(0,stride+.5-mark.speed)*.91)*startWeight+
                (1.72*bias+1.38*drive+(far?-.8:.8))*highKnee);
            const shinAngle=rad*(b+(4.5*bias+3.46*drive)*fold+1.9*startWeight);
            const pushOff=(table===home||table===pier)&&mark.f===-6&&n<0?rad*(n===-2?15:6):0;
            const mid=step(hip,-thighAngle+pushOff,thigh);
            const ankle=[...step(mid,shinAngle,shin),(c-(early?15:0)*startWeight+3*bias*fold)*rad];
            return {hip,mid,...free(ankle,.437*(1-s(0,.32,u))+.02),far,phase,mark};
        }
        // Ease the last extension on the level paving without the downhill offset.
        const late=table===paving?.21*s(.79,.89,u)*(1-s(.91,1,u)):0;
        const [ax,ay,r]=curve(recovery,10*u-late);
        const flight=sin(PI*u);
        const stretch=1+.043*sin(.28*mark.f)+(far?-.018:.012);
        const kick=flight*(8*sin(mark.f*.16)-8+24*rise);
        const catchUp=s(0,.25,u),drop=s(.82,1,u);
        const blend=(j,air,walk)=>mix(mix(start[j],mix(walk,air,run),catchUp),end[j],drop);
        const ankle=[blend(0,hip[0]+stretch*ax+rise*flight*48,mix(start[0],end[0],s(0,1,u))),
            blend(1,hip[1]+ay-kick-rise*s(.55,1,u)*91,mix(start[1],end[1],u)-flight*46),
            blend(2,r*rad+.55*mark.grade*(1-u)+.76*next.grade*u,.42*flight)];
        // Just after release the heel still pivots round the departing toe.
        // On the return it must have started moving back before touchdown.
        const leaving=start[0]+(n-mark.release)*(meadow?23:17);
        const arriving=end[0]-26*(next.f-n);
        ankle[0]=mix(leaving,ankle[0],s(.045,.30,u));
        ankle[0]=mix(ankle[0],arriving,.48*s(.81,.985,u));
        const span=ankle[0]-hip[0];
        const limit=mix(277,290,s(.52,.96,u));
        ankle[1]=min(ankle[1],hip[1]+Math.sqrt(max(0,limit**2-span**2)));
        return {hip,mid:knee(hip,ankle),...free(ankle,prev.shoe.flex*(1-s(0,.32,u))+.025),
            far,phase,mark};
    }
    // Pelvis takes the impact first. Shoulder pitch follows. The neck
    // absorbs part of the displacement to keep the gaze on the letter.
    const rideKeys=[[300,0],[290,.8],[287,1.3],[294,.73],[304,-.25],[311,-1],[309,-.86],[300,0]];
    const driveKeys=[[303,.18],[289,1],[287,1.24],[302,.34],[315,-.48],[320,-.93],[315,-.66],[303,.18]];
    function pose(n,t,mode){
        const quay=mode==='quay',hill=mode==='hill'||quay,glance=mode==='glance',close=mode==='close';
        const night=mode==='pier',back=mode==='launch'||mode==='return';
        const cycleNow=cycle(n,hill,back,quay,night),{near,far,u}=cycleNow;
        const offset=cycleNow.offset;
        const paceChange=hill?0:max(-1.04,(offset(n+3)-offset(n-3))/52);
        const scoop=mode==='launch'?1-s(-38,-17,n):0;
        const gather=mode==='launch'||night?s(-17,-8,n)*(1-s(-8,-1,n)):0;
        const dodge=back?s(70,87,n)*(1-s(91,106,n)):0;
        const shield=back?s(74,84,n)*(1-s(92,103,n)):0;
        const brake=hill?1-pace(n):0;
        const power=glance?s(10,21,n):(mode==='launch'||night)?s(-10,-2,n):1-brake;
        const reach=mode==='track'?s(28,34,n)*(1-s(36,44,n)):0;
        const w=cos((near+1)*PI/7);
        const incline=hill&&!quay?grade(slope(n)):0;
        const running=(night||back)&&n>=0;
        const [ride,pitch]=curve(running?driveKeys:rideKeys,u,true);
        const drive=.70*sin(.22*n-.9)+.22*sin(n*.46+.7)+.77*paceChange;
        const effort=.956+.095*drive+.065*sin(.087*n)-.07*brake-.15*dodge;
        const bounce=running?ride-297+.17*(effort-1)*(ride-297):(ride-297)*effort*(hill?1:.84);
        let h=mix(314,297+bounce,power)-reach*5-31*gather-10*dodge-44*scoop-11*(1-power)*Number(back||night);
        if(!hill)h+=1.46*paceChange*power;
        if(hill){
            h+=min(0,incline)*(38+30*s(2,4.6,u)*(1-s(5,7,u)))*power;
            h-=8*s(50,58,climb(n))*(1-s(58,67,climb(n)));
        }
        // The weight passes the last shoe. The bag and hands take longer
        // to settle than the shoulders. Leave the last two footprints fixed.
        const stopTime=hill?n+8*s(32,43,n)*(1-s(68,95,n)):n;
        const settle=hill?s(49,60,stopTime)*sin((stopTime-51)*.276)*Math.exp(-max(0,stopTime-60)/17):0;
        const breathing=(1-power)*(2.6*sin(t*4.68)+1.4*sin(t*6.92));
        const uphill=mode==='hill'?1-s(18,27,n):0;
        h+=uphill*(-2.6+10.2*s(2,4.35,u)*(1-s(5,7,u)));
        const attack=running?s(0,12,n)*(.075+.035*sin(.072*n+.4)+.03*s(256,308,n)):uphill*(.1+.018*drive);
        const lean=.045+attack+power*((hill?.162:.193)+.015*pitch+.02*w+.026*drive+.008*sin(t*3.1))
            +.49*scoop+.29*gather+.095*dodge+.057*paceChange*power+reach*.191-.116*brake*(1-s(59,73,stopTime))
            +(hill?power*(-.44*incline)+.074*s(57,66,stopTime)*(1-s(66,81,stopTime))-.03*settle+.012*brake*sin(4.62*t):0);
        const shoulder=step([0,-h],lean,-168);
        shoulder[1]+=power*(2.45*sin((u-.35)*tau/7)-2*w);
        // Opening her shoulders lets the swinging forearm drop as she looks up.
        const turn=glance?1-s(3,14,n):.087*power*sin((near-2)*PI/7)+.12*dodge;
        let catchPose=null;
        if(mode==='track' && n>=23 && n<=47){
            // Lead in from the faster cycle and rejoin it on the backswing.
            const key=curve(catchKeys,clamp((n-25)/22)*22);
            const weight=s(22,31,n)*(1-s(40,48,n));
            catchPose={key,weight};
        }
        const pump=running?.87*s(0,14,n)*(1-.88*shield):.78*uphill;
        const body={h,power,pump,shoulder,lean,breathing,turn,settle,stretch:reach,t,drive,effort,catchPose,shield,scoop};
        const legs=[leg(n,true,h,power,cycleNow,hill),leg(n,false,h,power,cycleNow,hill)];
        const lead=running?1.12*s(1,13,n):.79*uphill;
        const arms=[arm(far+lead,true,body,0),arm(near+lead,false,body,reach)];
        // The gaze moves before the chin. Exposure lengths are in frames.
        const blink=(center,width=2.2)=>s(.26,width*(n<center?.91:1.26),abs(n-center));
        let p={t,wind:.46+.5*power,turn:0,open:1,breath:.29+.14*sin(t*5),
            look:.2,side:.67,effort:.65,awe:0,smile:0,tilt:-.034+.036*reach};
        if(glance){
            const snap=s(.35,4,n),turn=s(3,14.7,n),duck=s(12,19,n);
            Object.assign(p,{turn:.82-.792*turn,open:blink(4,2.1),
                effort:.17+.58*duck,awe:.85*snap*(1-duck),breath:.48*snap*(1-duck),
                brow:1.95*s(3,7,n)-2.3*s(8,15,n),side:-.27+1.04*snap,look:-.68+1.48*snap-.68*duck,tilt:-.025-.101*s(5,15,n)+.118*duck});
        }else if(close){
            // The smile is for the ascending letters. Her gaze gets
            // there first, then the chin lifts and the cheek rounds.
            const f=n-117,see=s(12,21,f),lift=s(18,49,f),joy=s(38,67,f);
            Object.assign(p,{turn:.014+.012*lift,open:blink(128)*(1-.061*joy),
                effort:.79*(1-see),awe:.84*see-.61*joy,smile:.91*joy,
                breath:.13+.05*sin(f*.27)+.35*see-.448*s(34,53,f),
                brow:1.75*s(13,21,f)-2.36*s(24,49,f)-2.8*joy,
                look:.22+.55*see+.19*s(45,68,f),side:.85-.14*lift+.15*joy,
                following:true,tilt:.008-.237*lift-.11*s(48,76,f)+.009*sin(f*.19)});
        }else if(hill){
            p.tilt=-.095-.29*s(33,69,stopTime)+.035*sin(t*2.7)+.16*incline+.056*settle;
            p.open=blink(111);p.look=.72;p.effort=.62*power;
            p.breath=.19+.12*cos(t*5);p.smile=.72*s(94,135,n);
        }else{
            p.look=.12-.18*reach+.58*s(37,44,n);
            p.effort=.61+.31*reach;p.open=blink(46);
            p.tilt+=-.112*s(38,51,n)+.026*sin(n*.21);
        }
        p.tilt+=.134*shield+.37*attack;
        p.tilt+=power*(.012*sin((near-2)*tau/7)-.011*w+.012*drive);
        // Keep the eye on its mark through the downstroke.
        p.sweep=power*(.73*sin((near-2.8)*tau/7)+.42*drive)+.65*settle;
        const head=[shoulder[0]+7+power*(17-1.6*pitch)+10*reach+2.6*w*power-13*p.turn*power+5*p.smile*p.turn,
            shoulder[1]-72-5*reach-2*p.turn+3*p.smile*p.turn+power*(4+.49*bounce+2.4*cos(near*tau/7))+breathing];
        return {...body,legs,arms,head,p,reach,near,brake,mode,ground:hill?slope(n):distance(n,offset),x:hill?slope(n):offset(n)};
    }
    return {pose,stride,slope,road,home,pier,pierX,pierDistance,roadX,scale,prints,hill,trail,grade,outsole,tread};
})();
