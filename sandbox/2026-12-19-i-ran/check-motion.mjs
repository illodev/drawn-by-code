// Run from the repository root with Node. No browser, canvas or recording needed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const load = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const {m,Vera,Tide} = runInNewContext(['../../engine/core.js', '../../styles/painted-fantasy/paint.js', 'movement.js', 'vera.js', 'tidal.js']
    .map(load).join('\n') + '\n;({m:Movement,Vera,Tide})');
let supports = 0, frames = 0;
const length = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
function checkLength(a,b,expected,frame) {
    const d = length(a,b);
    assert.ok(Math.abs(d-expected)<1e-6, `Length on frame ${frame}: ${d} instead of ${expected}`);
}
for (const [mode,first,end,origin] of [['glance',59,78,59],['track',78,195,78],
                                      ['close',195,273,78],['hill',311,467,311],
                                      ['launch',974,1020,1013],['return',1020,1091,1013],['return',1130,1209,1076],['quay',1720,1799,1696],
                                      ['pier',3175,3558,3194],['pier',4032,4111,3942],
                                      ['quay',4111,4190,4089]]) {
    const feet = [undefined,undefined];
    let airborne = 0;
    const wristTrail = [[],[]], previousLeg = [];
    const direction=(a,b)=>Math.atan2(b[0]-a[0], b[1]-a[1])*180/Math.PI;
    for (let f=first; f<end; f++) {
        const n=f-origin, o=m.pose(n,n/24,mode);
        frames++;
        assert.ok(o.head.every(Number.isFinite));
        for (const {base,elbow,wrist,far,thumbSide,hand} of o.arms) {
            assert.equal(thumbSide,far?-1:1);
            assert.ok(Number.isFinite(hand));
            // The drawing hand used to jump through the catch as the
            // running swing and the reach both pulled it forward.
            if (mode!=='hill') {
                const trail=wristTrail[Number(far)];
                const prev=trail.at(-1), before=trail.at(-2);
                if (prev) assert.ok(length(wrist,prev)<110,'Wrist jump at '+f);
                if (before) {
                    const predicted=prev.map((x,j)=>2*x-before[j]);
                    assert.ok(length(wrist,predicted)<75,'Wrist reversal at '+f);
                }
                trail.push(wrist);
            }
            checkLength(base,elbow,105,f);
            checkLength(elbow,wrist,90,f);
        }
        if (mode==='glance'||mode==='close') continue;
        const slope=mode==='hill',hill=slope||mode==='quay', scale=hill?m.scale:1;
        const loaded=o.legs.filter(l=>l.contact).length;
        airborne=loaded?0:airborne+1;
        assert.ok(airborne<=(['launch','return','pier'].includes(mode)?3:2), 'Long flight between supports at '+f);
        if(hill && n>=58) assert.equal(loaded,2,'Lost a foot after braking at '+f);
        const ox=o.ground, oy=slope?m.trail(o.x):0;
        for (const {hip,mid,ankle,far,shoe,contact,mark} of o.legs) {
            checkLength(hip,mid,147,f);
            checkLength(mid,ankle,147,f);
            // Bound changes in pose even where a leg has the right length
            // and the sole clears the road. Near full extension the knee
            // used to fold or straighten by over 25 degrees in one drawing.
            const angles=[direction(hip,mid),direction(mid,ankle)];
            const prior=previousLeg[Number(far)];
            if(prior){
                assert.ok(Math.abs(angles[0]-prior[0])<(hill?24:18),'Thigh jump at '+f);
                assert.ok(Math.abs(angles[1]-prior[1])<(hill?28:25),'Shin jump at '+f);
            }
            previousLeg[Number(far)]=angles;
            const [x,y,a]=ankle;
            function project(tx,ty) {
                const [u,v]=m.outsole(shoe,tx,ty);
                return [ox+scale*(x+u*Math.cos(a)-v*Math.sin(a)),
                        oy+scale*(y+u*Math.sin(a)+v*Math.cos(a))];
            }
            // The curved trail can differ slightly from the tangent of a footprint.
            for (const t of m.tread) {
                const [px,py]=project(...t);
                const depth=py-(slope?m.trail(px):0);
                assert.ok(depth<(slope?1.2:1e-6), `Sole below ground at ${f} by ${depth}`);
            }
            const i=Number(far);
            if (!contact) {
                feet[i]=undefined;
                continue;
            }
            // Reconstruct the footprint from the rendered contact point.
            // Switching from heel to toe must leave the footprint stationary.
            const {x:tx,y:ty,grade:r}=contact;
            const [ax,ay]=project(tx,ty);
            const anchor=[ax-scale*tx*Math.cos(r),ay-scale*tx*Math.sin(r)];
            const expected=[mark.x,mark.y];
            assert.ok(length(anchor,expected)<1e-6, `Missed support at ${f}`);
            if (feet[i]) assert.ok(length(anchor,feet[i])<1e-6, `Foot slid at ${f}`);
            feet[i]=anchor;
            supports++;
        }
    }
}
for(const [mode,frame] of [['glance',4],['track',46],['close',128],['hill',111]]){
    assert.equal(m.pose(frame,frame/24,mode).p.open,0,mode+' blink');
    assert.equal(m.pose(frame+3,(frame+3)/24,mode).p.open,1,mode+' eyes reopen');
}
// Check the alignment in head space, before the whole head tilts.
const before=Vera.model(m.pose(171,171/24,'close').p);
for(let n=171;n<=194;n++){
    const {nearEye,farEye,cx,cy}=Vera.model(m.pose(n,n/24,'close').p);
    assert.ok(Math.abs(nearEye[1]-farEye[1])<4,'Skewed smile at '+(78+n));
    assert.ok(length([cx,cy],[before.cx,before.cy])<22,'Chin drift at '+(78+n));
}
// As the letters lift she smiles in profile, still watching them.
for(let n=171;n<=194;n++){
    const p=m.pose(n,n/24,'close').p;
    assert.equal(Vera.model(p).visible,0);
    assert.ok(p.turn<.04 && p.look>.74 && p.side>.67 && p.open>.92);
    if(n>=183)assert.ok(p.smile>.77);
}
console.log(`${frames} character frames, ${supports} supports, 4 blinks and the smile in profile verified.`);

// The new passage follows the recorded beats. A constant grid fitted to
// the opening 41 drum hits drifts slightly as the playing relaxes.
const edit=runInNewContext(load('scene.js'),{Motion:{scene:s=>s}});
const audio=JSON.parse(load('audio.json'));
assert.equal(audio.frames,Math.round(edit.duration*edit.fps));
assert.equal(edit.fps,audio.fps);
assert.equal(edit.shots[16][0]*edit.fps,935);
assert.equal(edit.shots.length,95);
let last=0;
for(const [start,end,name] of edit.shots){
    assert.equal(start,last,name+' does not follow the preceding shot');
    assert.ok(end>start && Number.isInteger(end*edit.fps));
    last=end;
}
assert.equal(last,edit.duration);
const added=edit.shots.slice(7);
assert.equal(added.length,88);
let peak=0;
for (const [t,,name] of added) {
    const err=Math.min(...audio.drumOnsetsSeconds.map(onset=>Math.abs(onset-(audio.sourceInSeconds+t))));
    assert.ok(err<=.5/edit.fps+1e-8,name+' cut missed the nearest recorded beat');
    peak=Math.max(peak,err);
}
console.log(`${added.length} cuts to recorded drum hits verified, maximum error ${(peak*1000).toFixed(2)} ms.`);

// Follow the same expression right through the close-up. The nod
// subsides before the paper draws her eye. Neither gesture restarts.
const greeting=Array.from({length:137},(_,i)=>Tide.greeting(i/24));
for(const [channel,peak,limit] of [[0,76,.05],[4,53,.13]]) {
    for(let i=1;i<greeting.length;i++){
        const d=greeting[i][channel]-greeting[i-1][channel];
        assert.ok(i<=peak?d>=-1e-8:d<=1e-8,'Repeated gesture on '+(700+i));
        assert.ok(Math.abs(d)<limit,'Gesture skipped at '+(700+i));
    }
}
assert.equal(greeting[78][0],greeting[79][0]);
assert.ok(greeting[79][1]<0 && greeting[116][1]>0,'Eyes should follow the letter');
console.log('Single smile and nod across 137 drawings of the greeting verified.');

// Sweep the full projection in small increments, including the angle where
// the far orbit used to appear all at once.
let previous=0;
for(let i=0;i<=400;i++){
    const {visible,farEye,farWidth,temple}=Vera.model({turn:i/400,smile:0,breath:.32});
    assert.ok(visible>=previous-1e-8 && visible<=previous+.018,'Sudden change in the far orbit at '+i);
    if(i===0)assert.equal(visible,0);
    if(i===400)assert.equal(visible,1);
    if(i===120)assert.ok(farEye[0]-farWidth*12<temple && visible>.45);
    previous=visible;
}
// The splash starts on 888. Until then, the rubber must clear the water.
// Once the heel descends, the tip must not lift out again.
for(let f=876;f<896;f++){
    const {leg,level,k,rot}=Tide.wade(f);
    checkLength(leg.hip,leg.mid,147,f);
    checkLength(leg.mid,leg.ankle,147,f);
    const depths=m.tread.map(([x,y])=>{
        const [u,v]=m.outsole(leg.shoe,x,y);
        return level+k*(u*Math.sin(rot)+v*Math.cos(rot))-599;
    });
    if(f<888) assert.ok(Math.max(...depths)<0,'Early splash at '+f);
    else assert.ok(depths[2]>=-1e-6 && depths[2]<19,'Toe at waterline on '+f);
}
console.log('401 head angles and the 20 drawings of the step into the pool verified.');

// Capture the transforms of the actual boat drawing with a lightweight
// canvas double. Panning a fixed wave phase must only change screen X.
const painter={
    ...runInNewContext(['../../engine/core.js','../../styles/painted-fantasy/paint.js']
        .map(load).join('\n')+'\n;Gouache'),
    draw(){},spot(){},dab(){},plate:()=>({canvas:{width:444,height:317},draw(){}})
};
const navigation=runInNewContext(load('navigation.js')+'\n;Navigation',{Gouache:painter});
function ship(t,x){
    let height,roll;
    const g={globalAlpha:1,save(){},restore(){},scale(){},drawImage(){},
        translate(dx,dy){if(dx===x)height=dy;},rotate(a){roll=a;}};
    navigation.boat(g,x,552,.885,t,3);
    return [height,roll];
}
let lastShip;
for(let i=0;i<78;i++){
    const current=ship(i/24,843+192*i/78);
    assert.deepEqual(current,ship(i/24,436));
    if(lastShip){
        assert.ok(Math.abs(current[0]-lastShip[0])<.25,'Hull jitter at '+i);
        assert.ok(Math.abs(current[1]-lastShip[1])<.002,'Roll jitter at '+i);
    }
    lastShip=current;
}
console.log('78 harbour frames verified against a second camera position.');

// A fade belongs to the final cel. Drawing the mouth, neck and jaw
// with independent opacity used to expose the hidden edge of the neck.
// Use a drawing double to catch both a missing cel and a leaked transform.
let stack=0,painted=0;
const surface={
    globalAlpha:1,translate(){},rotate(){},scale(){},clip(){},
    save(){stack++;},restore(){assert.ok(stack>0);stack--;}
};
const drawKeeper=runInNewContext(load('keeper.js')+'\n;Keeper',{
    Gouache:{...painter,stroke(){},box(){},ramp(){},glow(){}},
    PortraitCel:(target,paint)=>{
        assert.equal(target.globalAlpha,.46);
        paint(surface);
        assert.equal(stack,0,'Head transform leaked into the next reflection');
        painted++;
    }
});
for(let i=0;i<32;i++){
    const u=i/31;
    drawKeeper({globalAlpha:.46},635,412,2.1,11+u,u,.1,-.14,i===8?0:1,u,u-.5,u);
}
assert.equal(painted,32);
for(const table of [m.road,m.home,m.pier]){
    const intervals=table.slice(1).map((mark,i)=>[table[i].f,mark.f-table[i].f]);
    for(const [f,dt] of intervals){
        const base=table===m.road||f<0?5:6;
        assert.ok(dt===base||dt===base+1,'Uneven acceleration at '+f);
    }
}
console.log('32 keeper drawings verified at partial opacity. Checked the cadence of the three runs.');

// In the wide view the camera, rail, bank and hull all use the same
// projection. An anchored boat must stay framed by the same two piers.
const {Tram,ShopCat}=runInNewContext(load('tram.js')+'\n'+load('cat.js')+'\n;({Tram,ShopCat})',{Gouache:painter});
const final=Tram.view(39);
const lastLamp=Tram.closeView(38);
assert.ok(length([lastLamp.x,lastLamp.y],final.P(final.nose,465,75))<3,'Missed the reflection at the cut');
for(let n=1;n<39;n++){
    const a=Tram.closeView(n-1),b=Tram.closeView(n);
    assert.ok(a.k>=b.k && a.k-b.k<.04,'Fast change of framing at '+(1523+n));
}
let lastNose=Infinity;
for(let n=0;n<119;n++){
    const {P,nose}=Tram.view(n);
    assert.ok(nose<lastNose);
    if(n)assert.ok(Math.abs(lastNose-nose-19.75)<1e-8);
    lastNose=nose;
    if(n<39)continue;
    for(const p of [[16,851],[450,851],[884,851],[1318,851],[1752,521,75],
                    [652,825,-112],[802,851,590],[1430,851,696]]){
        assert.deepEqual(P(...p),final.P(...p),'Landscape drift at '+(1523+n));
    }
    const a=P(802,851,590)[0],b=P(1430,851,696)[0];
    assert.ok(a>P(450,851)[0] && a<P(884,851)[0]);
    assert.ok(b>P(884,851)[0] && b<P(1318,851)[0]);
}
for(let n=0;n<58;n++){
    const catAt=i=>ShopCat.pose(i/24,i/58);
    const head=catAt(n);
    if(n>0&&n<57){
        const prev=catAt(n-1),next=catAt(n+1);
        assert.ok(Math.abs(next.turn+prev.turn-2*head.turn)<.05);
        assert.ok(length([head.x,head.y],[prev.x,prev.y])<5.4);
    }
    const paws=[true,false].map(side=>ShopCat.support(side,n/58));
    assert.ok(paws.some(p=>p.floor-p.y<.24),'Both forepaws airborne at '+(1209+n));
    assert.ok(paws[1].x-paws[0].x>54);
    for(const p of paws)assert.ok(p.y<=p.floor && p.y>=p.floor-11);
}
console.log('Full tram traversal, 80 locked views and 58 pairs of paw positions verified.');

// From the sea gate, measure the hulls against the painted horizon.
// Height above the water and distance to the horizon scale together.
const emptyPaint={...painter,stroke(){},box(){},ramp(){},glow(){}};
let horizon;
const boats=new Map();
const evening=runInNewContext(load('evening.js')+'\n;Evening',{
    Gouache:emptyPaint,
    Dusk:{horizon(g,t,h){horizon=h;}},
    Navigation:{boat(g,x,y,k,t,id){
        assert.ok(y>horizon && Math.abs(y-horizon-252*k)<1e-6);
        if(boats.has(id))assert.deepEqual([x,y,k,horizon],boats.get(id),'Drifting mooring '+id);
        boats.set(id,[x,y,k,horizon]);
    }}
});
for(let n=0;n<79;n++)evening.anchorage(surface,n/24,n/79);
assert.equal(boats.size,7);

// The glass, gears and keeper each have a drawing plane. The contact
// point is fixed on the centre line before the oblique projection.
const beacon=runInNewContext(load('beacon.js')+'\n;Beacon',{Gouache:emptyPaint});
assert.equal(beacon.optics,beacon.balcony);
let lastFrame;
for(let n=0;n<159;n++){
    const frame=beacon.track(n);
    const {spin,mate,pan,rise,distance}=frame;
    assert.ok(Math.abs(distance-7.7*(28+18))<1e-6);
    assert.ok(Math.abs(spin*28+mate*18-Math.PI)<1e-6);
    if(lastFrame){
        assert.ok(Math.abs(spin-lastFrame.spin-.56/24)<1e-6);
        assert.ok(pan>=lastFrame.pan && rise>=lastFrame.rise);
        for(const [x,y,limit] of [['lampX','lampY',21],['hubX','hubY',23],['x','y',24]]){
            if(x==='hubX' && lastFrame.hubY>1374)continue; // below the frame
            assert.ok(length([frame[x],frame[y]],[lastFrame[x],lastFrame[y]])<limit,
                'Pan jumped at '+(n+1957)+' on '+x);
        }
    }
    lastFrame=frame;
}
assert.ok(lastFrame.x>800 && lastFrame.x<1350 && lastFrame.pan===1);

let angle;
for(let i=0;i<=180;i++){
    const j=Vera.jawTurn(i/200);
    assert.ok(j.jx<j.cx && j.cx<j.cheek && j.jy<j.cy);
    if(angle){
        assert.ok(j.cy<=angle.cy && j.cx<=angle.cx);
        assert.ok(length([j.cx,j.cy],[angle.cx,angle.cy])<.4,'Broken jaw arc at '+i);
    }
    angle=j;
}
assert.ok(angle.cy<=62 && angle.ex>angle.cx);
console.log('The lamp matches across the cut, and 181 angles of the turn away are continuous.');
console.log('Seven moorings over 79 frames and the 159-frame move from the gears to the keeper verified.');

// The flying fish leave and return to one water level. A fin never
// snaps into its open pose in a single drawing.
const {Shoal,Jetty}=runInNewContext(['../../engine/core.js',
    '../../styles/painted-fantasy/paint.js','shoal.js','jetty.js'].map(load).join('\n')+
    '\n;({Shoal,Jetty})');
for(let id=0;id<Shoal.count;id++){
    const {age,start,sea,land,speed}=Shoal.flight(0,id);
    const begin=Shoal.flight(-age,id),end=Shoal.flight(land-age,id);
    assert.ok(length([begin.x,begin.y],[start,sea])<1e-6);
    assert.ok(length([end.x,end.y],[start+land*speed,sea])<1e-6);
    assert.equal(begin.spread,0);
    assert.equal(end.spread,0);
    const top=Shoal.flight(land/2-age,id);
    assert.ok(land<=(id===0?1.4:1.05) && land>=.6);
    assert.ok(Math.abs(top.tilt)<1e-8 && top.spread===1);
    assert.ok(Math.abs(top.y-sea+top.gravity*land**2/8)<1e-6);
    let prev=begin;
    for(let n=1;n<land*24;n++){
        const point=Shoal.flight(n/24-age,id);
        assert.ok(point.y<sea && point.x>prev.x);
        // Maximum slope of smoothstep is 1.5. Maximum pitch rate
        // occurs at the top of the parabola, where vertical speed is zero.
        assert.ok(Math.abs(point.spread-prev.spread)<=1.5/(.35*land*24));
        assert.ok(Math.abs(point.tilt-prev.tilt)<=point.gravity/(speed*24));
        assert.equal(point.k,begin.k);
        assert.ok(Math.abs(Math.tan(point.tilt)*speed-point.gravity*(point.age-land/2))<1e-6);
        assert.ok(point.tilt>prev.tilt);
        prev=point;
    }
}
// The return stroke must not stall or reverse the school. Test both
// directions, including the gold route under the surface.
for(const [points,d,seed,wet] of [
    [[-292,1072,518,278,1148,990,1841,-16],2.4,3,true],
    [[1786,311,1137,556,628,118,-162,94],1.61,8.4,false],
    [[-466,1146,513,306,941,812,2073,224],1.53,6.1,false]
]){
    let last=Shoal.route(0,d,points,seed,wet);
    const speeds=[];
    for(let n=1;n<d*24;n++){
        const m=Shoal.route(n/24,d,points,seed,wet);
        const dx=m.facing*(m.x-last.x),dy=m.y-last.y;
        assert.ok(dx>0 && m.a>last.a);
        assert.ok(Math.abs(Math.atan2(dy,dx)-m.tilt)<.15);
        assert.ok(Math.abs(m.tilt-last.tilt)<.16);
        speeds.push(Math.hypot(dx,dy));
        last=m;
    }
    if(wet)assert.ok(Math.max(...speeds)>1.4*Math.min(...speeds));
}
// Compare the contact with the wet wood, and every pair of lanterns,
// to the individual drum transients in the recording.
function onTime(frame){
    const t=audio.sourceInSeconds+frame/24;
    return audio.drumOnsetsSeconds.some(a=>Math.abs(a-t)<.5/24);
}
assert.ok(onTime(2898));
assert.ok(onTime(2760));
for(let n=0;n<39;n++){
    const p=Jetty.fall(n);
    if(n===20)assert.deepEqual([p.x,p.y],[778,509]);
    if(n<20)assert.ok(p.y<509);
    else assert.ok(p.y<513 && Math.abs(p.spin-Math.PI)<.08);
}
for(const [i,n] of Jetty.lights.entries()){
    assert.ok(onTime(2779+n));
    const a=Jetty.post(i,-1),b=Jetty.post(i,1);
    assert.ok(Math.abs((a.x+b.x)/2-800)<1e-7);
    assert.equal(a.y,b.y);
    assert.ok(Math.abs((b.x-800)/b.y-657/352)<1e-7);
    if(i>0)assert.ok(a.y<Jetty.post(i-1,-1).y);
}
console.log('15 flights, three swimming and gliding paths, petal contact, 10 pairs of lamps and their vanishing point verified.');

// The flukes follow the stock, while the rostrum stays on a steady line.
// These marks are shared across the cut from the school to the eye.
const {Whale,Current,Pier}=runInNewContext(['../../engine/core.js',
    '../../styles/painted-fantasy/paint.js','movement.js','navigation.js','harbour.js','whale.js','current.js','pier.js']
    .map(load).join('\n')+'\n;({Whale,Current,Pier})');
let prevStock;
for(let n=0;n<24*21;n++){
    const m=Whale.spine(n/24);
    if(prevStock){
        assert.ok(length([m.x,m.tip],[prevStock.x,prevStock.tip])<26);
        assert.ok(Math.abs(m.hinge-prevStock.hinge)<.18);
    }
    prevStock=m;
}
let closed=0;
for(let n=0;n<79;n++){
    const p=Current.detail(n),q=Current.detail(n+1);
    // The eye follows the envelope on both sides of the blink.
    assert.equal(Math.sign(p.look),Math.sign(p.lx-p.x));
    assert.ok(length([p.x,p.y],[q.x,q.y])<22);
    assert.ok(Math.abs(q.look-p.look)<.21);
    if(p.open<.1)closed++;
}
assert.ok(closed>=1 && closed<=3);
for(let n=49;n<158;n++){
    const p=Current.approach(n-1),q=Current.approach(n);
    assert.ok(q.x>p.x&&length([p.x,p.y],[q.x,q.y])<34);
}
const lastTimber=m.pier.find(foot=>foot.f===292),firstLight=m.pier.find(foot=>foot.f===298);
assert.ok(lastTimber.x+68<Pier.end && firstLight.x-21>Pier.end);
assert.ok(onTime(3194+firstLight.f));
for(let n=-19;n<364;n++){
    const v=Pier.lens(n,676,754,1.04,355,1839),o=Pier.runner(n);
    const [x,y]=v.point(Pier.ground(n),0);
    assert.ok(length([x,y],[676,754])<1e-6);
    assert.ok(v.zoom(-532)>v.k && v.zoom(532)<v.k);
    for(const leg of o.legs){
        if(!leg.contact)continue;
        const {origin,level}=leg.contact;
        const [px,py]=v.point(leg.mark.x,0);
        assert.ok(length([px,py],[x+v.k*origin,y+v.k*level])<1e-6);
        if(n>=298)assert.ok(leg.mark.x+68<Pier.lightEnd(n));
    }
}
console.log('Tail motion, eye tracking, night run projection and first contact beyond the pier verified.');

// A fast contact rate alone can hide a shuffle in profile. Check every
// flight in the return run and on the pier, including both shoe inserts.
for(const [mode,table,end] of [['return',m.home,133],['pier',m.pier,364]]){
    for(const [j,mark] of table.entries()){
        const next=table[j+1];
        if(mark.f<0 || !next || next.f>end)continue;
        const poses=Array.from({length:next.f-mark.f},(_,i)=>m.pose(mark.f+i,(mark.f+i)/24,mode));
        const flight=poses.filter(p=>p.legs.every(l=>!l.contact));
        assert.ok(flight.length===2||flight.length===3);
        assert.ok(next.x-mark.x>375);
        assert.ok(flight.some(p=>p.legs.find(l=>l.far===mark.far).mid[0]<-40));
        assert.ok(flight.some(p=>Math.abs(p.legs[0].ankle[0]-p.legs[1].ankle[0])>250));
        assert.ok(Math.max(...flight.map(p=>p.h))-Math.min(...poses.map(p=>p.h))>24);
    }
}
// Exercise the draw call through the old horizon cutoff. The finial
// of the closest lamp is 587 units above its footing, plus the glow.
const avenue=[];
const tilt=runInNewContext(load('current.js')+'\n;Current',{
    Gouache:{...emptyPaint,alpha(){},put(){}},
    Dusk:{horizon(){},flecks(){}},Evening:{beacon(){}},Shoal:{glitter(){},pass(){}},
    Whale,PortraitCel(){},Reply:{letter(){}},Jetty:{avenue(g,n,h){avenue[n-119]=h;}}
});
const start=tilt.skyMarks(0);
let visibleAfterHorizon=0;
for(let n=0;n<158;n++){
    tilt.cloud({restore(){}},n/24,0,n+2898);
    const marks=tilt.skyMarks(n),prev=tilt.skyMarks(Math.max(0,n-1));
    assert.ok(marks.h>=prev.h&&marks.h-prev.h<12);
    for(const name of ['near','far','east']){
        const [x,y,k]=marks[name];
        assert.equal(k,start[name][2]);
        assert.ok(Math.abs((y-marks.h)-(start[name][1]-start.h))<1e-6);
        assert.ok(x<=prev[name][0]&&prev[name][0]-x<2.4);
    }
    const crown=marks.h+Jetty.post(0,1).y-587;
    if(crown<1010)assert.equal(avenue[n],marks.h,'Pier culled before the lamps at '+n);
    if(crown<900&&marks.h>=900)visibleAfterHorizon++;
}
assert.ok(visibleAfterHorizon>15);
console.log('Rear extension, flight, cloud drift and the ten pairs of lamps through the tilt verified.');

// From the high street to the garden. A gust can pull the braid away
// from the centre of the casting, but must never stretch the clapper.
const {Chimes,Orchard}=runInNewContext(load('chimes.js')+'\n'+load('orchard.js')+
    '\n;({Chimes,Orchard})',{Gouache:painter,Movement:m,Harbour:{blink:()=>1}});
let peakSwing=0;
for(let n=0;n<78;n++){
    const {x,y,shell,rod,hinge}=Chimes.swing(n/24-.12);
    checkLength([0,32],hinge,74,n+3718);
    checkLength([-74*Math.sin(shell),32+74*Math.cos(shell)],hinge,0,n+3718);
    checkLength(hinge,[x,y],166,n+3718);
    checkLength([hinge[0]-166*Math.sin(rod),hinge[1]+166*Math.cos(rod)],[x,y],0,n+3718);
    assert.ok(Math.abs(rod-shell)<.555);
    peakSwing=Math.max(peakSwing,Math.abs(shell));
    if(n===77)assert.ok(Math.abs(shell)<.1);
}
assert.ok(peakSwing>.23);
// Check the wave at three depths of the field and the last two marks
// on the turf. The camera can drift after the feet have come to rest.
for(const [x,y,k,id,phase] of [[1217,406,1.47,2,.03],[573,447,2.01,18,.73],[-529,656,2.21,17,1.66]]){
    let prev=Orchard.shape(x,y,k,id,0,phase);
    for(let n=1;n<79;n++){
        const next=Orchard.shape(x,y,k,id,n/24,phase);
        assert.ok(next.open>=prev.open && next.open-prev.open<.105);
        assert.ok(length([prev.x,prev.y],[next.x,next.y])<22*k);
        prev=next;
    }
    assert.equal(prev.open,1);
}
let stanceCount=0;
for(let n=22;n<=100;n++){
    const {x,pan,o,k}=Orchard.landing(n);
    const prev=Orchard.landing(Math.max(n-1,22));
    assert.ok(Math.abs(pan-prev.pan)<37);
    assert.ok(Math.abs(x+pan-prev.x-prev.pan)<29);
    for(const leg of o.legs){
        if(!leg.contact)continue;
        const mark=762+(leg.mark.x-667)*k/m.scale;
        assert.ok(Math.abs(x+k*leg.contact.origin-mark)<1e-6);
        if(n>=50)stanceCount++;
    }
}
assert.equal(stanceCount,102);
console.log('Bell linkage, opening flowers, camera and the two final footholds on the island verified.');

// From the porthole to the meeting. Use the actual scene time to check
// the wing tips inside the aperture, the scale linkage and the eye lines.
const {Postern,Balance,Delivery}=runInNewContext(
    ['navigation.js','harbour.js','postern.js','balance.js','delivery.js'].map(load).join('\n')+
    '\n;({Postern,Balance,Delivery})',{Gouache:painter});
for(let n=0;n<79;n++){
    const {x,y,k,a,b,enter}=Postern.flight(n/24);
    if(n>=64){
        const halfSpan=196*(.98+.29*Math.sin(Math.PI*n/79)-.67*enter);
        assert.ok(Math.hypot((a-x)/.93,b-y)+halfSpan<k*287);
    }
    const p=Delivery.meeting(n/24);
    assert.ok(p.vera.x<p.mara.x-550);
    assert.ok(p.vera.side>0 && p.mara.look<0);
    if(n<22)assert.equal(p.mara.smile,.13);
    if(n===36)assert.ok(p.mara.smile>.34 && p.vera.smile===.23);
    if(n<42)assert.equal(p.vera.smile,.23);
}
for(let n=0;n<=117;n++){
    const {x,y,left,right,pitch}=Balance.parcel(n);
    const {height,angle}=Balance.response(n);
    if(n<=72)assert.equal(height,0);
    if(n<=78)assert.equal(angle,-1.85);
    assert.ok(Math.abs(angle)<=1.851);
    if(n>=72){
        assert.ok(Math.abs(y+444-height)<1e-8 && x===0);
        assert.ok(left+right<.01 && Math.abs(pitch-.26)<1e-8);
    }
    if(n===117)assert.ok(Math.abs(angle-1.68)<.001);
}
const slots=new Set();
for(const [i,[col,row,start]] of Delivery.birds.entries()){
    const mark=col+','+row;
    assert.ok(!slots.has(mark));
    slots.add(mark);
    const {x0,y0}=Delivery.out(0,i);
    for(let n=0;n<79;n++){
        const {x,y,age,flick,k}=Delivery.out(n,i);
        assert.ok(Number.isFinite(x+y+k) && k>0);
        if(n<=start)assert.ok(x===x0 && y===y0 && flick===0);
        if(age===18)assert.equal(flick,1);
    }
}
assert.equal(slots.size,19);
console.log('Porthole clearance, tray contact, dial travel, 19 departures and the two responses verified.');

// From the chart to the first daylight. Keep the red pins, the lit
// route and the camera target in one set of map coordinates.
const {Route,Daybreak,Rig,Packet}=runInNewContext(
    ['postern.js','delivery.js','route.js','daybreak.js','rig.js','packet.js'].map(load).join('\n')+
    '\n;({Route,Daybreak,Rig,Packet})',{Gouache:painter});
Route.pins.forEach((pin,j)=>assert.ok(length(pin,Route.trace(j/3))<1e-8));
for(let i=1;i<=360;i++){
    const [x,y]=Route.trace(i/360),[px,py]=Route.trace((i-1)/360);
    assert.ok(x>=px-.12&&y<=py);
    assert.ok(Math.hypot(x-px,y-py)<3);
}
for(let n=0;n<79;n++){
    const t=n/24;
    for(let i=0;i<19;i++){
        const p=Daybreak.post(t,i);
        if(p.u<=0||p.x>1600||p.x<0)continue;
        assert.ok(p.k>0&&p.y>0&&p.y<900);
        assert.ok(p.x>Daybreak.post(t-1/24,i).x);
    }
    const a=Packet.journey(t),prev=Packet.journey(t-1/24);
    assert.ok(a.x>prev.x&&a.y-790*a.k>0);
    assert.ok(a.x-525*a.k>0&&a.x+632*a.k<1600);
    for(let i=-1;i<Packet.group.length;i++){
        const current=Packet.course(t,i),old=Packet.course(t-1/24,i);
        assert.ok(current.x>old.x&&current.k===old.k);
        assert.ok(Math.abs(current.y-old.y)<3);
    }
}
// Test all sail corners and the cloth between them during the gust.
// A reversal of winding in any cell puts the badge inside a fold.
const fixed=[[0,0,-289,-515],[1,0,52,-615],[0,1,-311,-149],[1,1,52,-135]];
for(let n=-79;n<=316;n++){
    const t=n/24;
    for(const [u,v,x,y] of fixed)assert.ok(length([x,y],Rig.sheet(t,u,v))<1e-6);
    for(const v of [0,1])assert.ok(length([0,42*v],Rig.ripple(t,0,v))<1e-7);
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
        const [x,y]=Rig.sheet(t,i/12,j/12);
        const [a,b]=Rig.sheet(t,(i+1)/12,j/12);
        const [c,d]=Rig.sheet(t,i/12,(j+1)/12);
        assert.ok((a-x)*(d-y)-(c-x)*(b-y)>0);
    }
}
console.log('Route pins, the flock, rigging, 396 sail poses and seven courses through the clouds verified.');
// The petals have enough room to turn edge on without touching either face.
for(let n=0;n<39;n++)for(let j=0;j<6;j++){
    const {x,y}=Route.petalTrack(n/24,j);
    if((x>182&&x<591)||(x>895&&x<1316))assert.ok(y<182||y>550);
}

// The last letter. The spring lags behind the loss of weight. Both
// reflections have time to settle before the cut back to the town.
const {Homeward,Shallows,PostRoad,Afterword}=runInNewContext(
    ['harbour.js','mail.js','postern.js','balance.js','homeward.js','shallows.js','postroad.js','afterword.js']
        .map(load).join('\n')+'\n;({Homeward,Shallows,PostRoad,Afterword})',
    {Gouache:painter,Daybreak,Navigation:navigation});
assert.ok(edit.duration+audio.sourceInSeconds >= audio.sourceDurationSeconds);
assert.ok(edit.duration+audio.sourceInSeconds-audio.sourceDurationSeconds<1/edit.fps);
assert.equal(Homeward.lift(14).height,29);
assert.ok(Homeward.lift(21).height<0);
assert.ok(Math.abs(Homeward.lift(78).height)<.01);
assert.ok(Math.abs(Homeward.lift(78).angle+1.85)<.0001);
for(let n=0;n<79;n++){
    const t=n/24,{vera,mara}=Homeward.company(t);
    if(n>=21)assert.ok(vera.side>0&&mara.look<0);
    const {p,m}=Shallows.close(t);
    assert.ok(p.x<m.x-290);
    if(t>1.55)assert.ok(p.open===0&&m.open===0);
    assert.ok(Shallows.skim(t+1/24).x>Shallows.skim(t).x);
}
// Test the four projected corners and the thickness of the near fold
// against the inner sill, after both wings have closed.
let previousEdge=-Infinity;
for(let n=10;n<=34;n++){
    const p=PostRoad.fold(n);
    assert.equal(p.left+p.right,0);
    for(const side of [-1,1])for(const v of [-53,53])for(const z of [-3.1,0]){
        const [x,y]=PostRoad.corner(p,side*84,v,z);
        assert.ok(x>391&&x<958,'Envelope width at '+n);
        if(n===34)assert.ok(y>855-(x-310)*13.5/700);
    }
    const [,bottom]=PostRoad.corner(p,0,53);
    assert.ok(bottom>previousEdge,'Reversal at '+n);
    previousEdge=bottom;
}
for(let n=0;n<154;n++){
    const t=n/24,cam=Afterword.camera(t);
    const [left,right]=[-1,1].map(side=>Afterword.growth(t,side));
    for(const m of [left,right]){
        assert.ok(length(Afterword.stem(m,1),[m.x,m.y])<1e-6);
        assert.ok(length(Afterword.stem(m,0),[673+22*m.side,864])<1e-6);
        const top=cam.y+cam.k*(m.y-828-71*m.sprout-72*m.open);
        assert.ok(top>0,'Bud above frame at '+(6222+n));
    }
    for(let i=0;i<31;i++){
        assert.ok(Afterword.stem(left,i/30)[0]+14<Afterword.stem(right,i/30)[0]);
    }
    if(t>3.74){
        assert.ok(length([cam.x-676*cam.k,cam.y-828*cam.k],[41,7])<1e-8);
        assert.ok(Math.abs(cam.k-1)<1e-10);
    }
}
console.log('Unloading, reflections, slot clearance, roots and framing of the final 154 drawings verified.');
