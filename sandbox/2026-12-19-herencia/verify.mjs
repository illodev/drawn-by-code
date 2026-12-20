// Numerical checks on the camera and on the separation of the two movements.
// Run with node verify.mjs after generating mix.wav. Rendering is unnecessary.
import './clock.js';
import './path.js';
import './inflation.js';
import './legacy.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const { optics,field } = globalThis.Transit;
const {radiusAt,outer,inner,isco,spin,inc,longitude}=Transit;
const {sin,cos,abs,sqrt}=Math;
// Reference Kerr branch, including its formal extension beyond the matching event.
assert(abs(outer+inner-2)<1e-14 && abs(outer*inner-spin**2)<1e-14);
assert(abs(isco**2-6*isco+8*spin*sqrt(isco)-3*spin*spin)<1e-12);
assert(abs(radiusAt(11.48)-outer)<1e-12);
assert(abs(radiusAt(28)-inner)<1e-12);
assert(radiusAt(28-1/24)-inner<.000004);
assert(optics(28)[23]>1e6);
assert(Math.hypot(optics(28)[21],optics(28)[22])<.04);
for(let i=20*24;i<671;i++)assert(optics(i/24)[23]<optics((i+1)/24)[23]);
let last=Infinity;
for(let i=0;i<=6720;i++){
    const t=i/240,a=optics(t), r=a[12];
    assert(a.every(Number.isFinite));
    assert((r<last || i>6710) && r>inner && a[13]>0);
    last=r;
    // Ingoing longitude derivative on this rain geodesic.
    const delta=1e-6*r,d=(longitude(r+delta)-longitude(r-delta))/(2*delta);
    const R=r*r+spin*spin;
    assert(abs(d-spin/(sqrt(R)*(sqrt(R)+sqrt(2*r))))<.00012);
}
console.log({spin,outer,inner,isco,endOfKerrReference:last,latitude:inc});
const calls=[];
runInNewContext(source('lens.js')+source('infall.js')+source('release.js')+source('scene.js'),{
    document:{currentScript:{src:'http://localhost/scene.js'}},
    Motion:{scene:o=>{calls.push(o)}},
    Legacy:globalThis.Legacy, SpinLaw:globalThis.SpinLaw, Transit:globalThis.Transit, Interior:globalThis.Interior, PulseClock:globalThis.PulseClock
});
const shader=runInNewContext(source('lens.js')+source('infall.js')+'\nInfall',{SpinLaw:globalThis.SpinLaw});
assert(!/uSea|sampler2D/.test(shader));
const film=calls[0];
assert(film.fps*film.duration===2016);
const counts={fall:0,threads:0,black:0,release:0};
for(let i=0;i<2016;i++){
    let result=null,draws=0,buffer=false,threads=false;
    const t=i/24;
    const env={W:2560,H:1080,state:{
        veil: (time,a)=>{assert.equal(time,t-13);assert(a[12]<outer && a[12]>inner);threads=true},
        sea: time=>{assert.equal(time,t-Legacy.start);buffer=true},
        L:{render: (g,name,info)=>{
            draws++;result=name;
            assert.equal(!!info.plate,t>=80);
            if(info.plate){
                const marks=[];
                info.plate({measureText:txt=>({width:20*txt.length}),fillText:txt=>marks.push(txt)});
                assert.equal(marks.join(' '),'illodev × Codex');
                assert(Number.isFinite(info.a[39]));
                if(t>=81.05 && t<=82.05)assert(info.a[39]>1.8);
            }
        }}
    }};
    film.draw({fillRect(){draws++;assert.equal(this.fillStyle,'black');result='black'}},t,env);
    assert.equal(draws,1);
    assert.equal(result,i<792?'fall':i<984?'threads':i>=1050&&i<1092?'black':'release');
    assert.equal(buffer,i>=1092);
    assert.equal(threads,i>=792&&i<1050);
    counts[result]++;
}
console.log(counts);
assert.equal(counts.black,42);
assert.equal(film.duration,Legacy.duration);
for(let i=1;i<film.shots.length;i++)assert.equal(film.shots[i-1][1],film.shots[i][0]);
assert.equal(film.shots.at(-1)[1],film.duration);
assert.equal(film.shots[0][0],0);
const {transfer,frame,scale,beats,disk}=Legacy;
for(let i=0;i<9600;i++){
    const t=i/240,b=transfer(t),params=frame(t);
    assert(params.length===39 && params.every(Number.isFinite));
    assert(abs(b.hot+b.cold-1)<1e-14);
    assert(b.hot>=0 && b.cold>=0);
    assert(params[33]===spin && params[34]===optics(0)[3] && params[35]===inc);
    if(t>22.11)assert(scale(t)>scale(t-1/240));
}
for(const [t,x,dir,w] of beats){
    const pre=transfer(t-.5*w),post=transfer(t+.5*w);
    assert.equal(pre.hot,post.cold);
    assert.equal(pre.hot,dir===1?1:0);
    assert(abs(transfer(t).hot-.5)<1e-12 && transfer(t).envelope>.99);
}
assert(source('lens.js').includes('diskDrift(r,SPIN,TIME)'));
assert(source('birth.js').includes('diskDrift(rho,spin,'));
console.log('Paired events',beats.length,'scale at fade',scale(38.08));
const wav=readFileSync(new URL('mix.wav',import.meta.url));
assert.equal(wav.readUInt32LE(24),48000);
assert.equal(wav.readUInt16LE(22),2);
assert.equal(wav.length,44+48000*84*4);
const silence=wav.subarray(44+43.75*192000,44+45.5*192000);
assert(silence.every(v=>v===0));
assert(wav.subarray(44+46*192000,44+49*192000).some(v=>v!==0));
assert(wav.subarray(44+76*192000,44+83*192000).some(v=>v!==0));
assert(abs(optics(13.9)[14]-Math.PI)<.001);
assert.deepEqual(Interior.optics(33),Interior.optics(37));
await import('./rays.js');
const grid=Rain.trace();
assert(grid.every(Number.isFinite));
let smallest=outer;
for(let i=0;i<=Rain.angles;i++){
    // The raw radius is diagnostic only. Near r_minus its change per step
    // can be 2e-15, below a float texture ULP. Check the original trajectory
    // in double precision, plus the exact rounding of its diagnostic channel.
    const trajectory=Rain.track(Math.PI*(2*i/Rain.angles-1));
    let last=Infinity;
    for(let j=0;j<=Rain.steps;j++){
        const k=4*(i*(Rain.steps+1)+j), r=trajectory[2*j];
        assert.equal(grid[k+2],Math.fround(r));
        assert(inner<r && r<outer && r<last);
        last=r;
        smallest=Math.min(smallest,r);
    }
    const angle=Math.PI*(2*i/Rain.angles-1),k=4*(i*(Rain.steps+1)+1);
    assert(abs(grid[k]*Rain.steps-cos(angle))<.002);
    assert(abs(grid[k+1]*Rain.steps-sin(angle))<.002);
}
console.log('All 513 future rays stay between the two horizons. Minimum r =',smallest);
