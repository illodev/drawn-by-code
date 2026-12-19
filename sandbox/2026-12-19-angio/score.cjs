// ANGIO · Original score at 75 BPM, 48 kHz stereo.
// Oscillators and seeded noise generate every sound.
const fs=require('node:fs');
const {abs,sin,cos,exp,PI,tanh,sqrt,min,max,round}=Math;
const SR=48000, tau=2*PI, duration=34, N=duration*SR;
let seed=31417;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);
const freq=midi=>440*2**((midi-69)/12);
const L=new Float64Array(N), R=new Float64Array(N), A=new Float64Array(N), B=new Float64Array(N);
const smooth=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
function voice(start,seconds,level,pan,send,osc){
 const first=round(SR*start), last=min(N,first+round(seconds*SR));
 const l=level*sqrt((1-pan)*.5),r=level*sqrt((1+pan)*.5);
 for(let i=first;i<last;i++){
   const t=(i-first)/SR;
   const amp=osc(t,i)*smooth(seconds,seconds-.006,t);
   if(i<0)continue;
   L[i]+=amp*l;R[i]+=amp*r;A[i]+=amp*l*send;B[i]+=amp*r*send;
 }
}
function heart(time,level,high){
 const len=high?.28:.39,base=(high?77:49)*(1+.025*rand());let low=0;
 voice(time,len,level,high?.054:-.04,.105,t=>{
   low+=.032*(rand()-low);
   const p=tau*(base*t+(high?1.08:1.75)*(1-exp(-t*36)));
   const env=(1-exp(-t*158))*exp(-t*(high?24:15));
   return env*(sin(p)+.34*sin(1.71*p+.45)+.23*sin(2.4*p+.89)+.18*low)+low*exp(-t*40)*.64
 });
}
for(let i=0;i<34;i++){
 const t=.617+.8*i;
 const a=.43*(.53+.47*smooth(8,1,t))*(1-.41*smooth(11.9,12.15,t)*smooth(16.6,15,t))*(1-.64*smooth(18.9,21.1,t))*smooth(27,24,t);
 heart(t,a,false);heart(t+.238+.006*rand(),.59*a,true)
}
function bow(start,hold,note,lvl,pan,attack=.93){
 const f=freq(note);
 for(let j=0;j<3;j++){
   const h=f*tau*2**(((j-1)*6+rand()*1.7)/1200),phase=PI*rand(),vib=.126+.038*rand();
   voice(start+j*.034,hold+2.35,lvl*(j===1?.49:.31),pan+(j-1)*.21,.69,t=>{
    const a=phase+t*h+.095*sin(tau*vib*t+phase)+.014*sin(27.5*t+phase);
    const c=.41+.28*sin(phase*.6+t*1.52);
    const env=smooth(0,attack,t)*smooth(hold+2.35,hold-.6,t);
    return env*(.86+.14*cos(.61*t+phase))*(sin(a)+.21*sin(2*a+.13)+c*.25*sin(3*a+.26)+.067*sin(4*a)+c*.04*sin(6*a))
   });
 }
}
function chord(start,duration,notes,v,atk){
 notes.forEach((note,i)=>bow(start+.061*i,duration,note,v*(i===0?1.2:.81)/(1+i*.086),[.0,-.23,.32,-.4,.51,-.14][i],atk+.055*i));
}
// Harmonics open up as the camera pulls back.
chord(-.50,5.25,[38,45,57,64],.074,2.1);
chord(3.12,4.62,[34,41,53,60,62],.079,1.52);
chord(6.48,4.52,[31,43,50,57,65],.098,1.44);
chord(9.58,2.65,[36,43,55,62,64],.088,1.33);
chord(11.81,3.54,[41,48,57,64,69],.060,.45);
chord(14.55,3.84,[34,46,53,60,69],.085,1.77);
chord(17.39,3.38,[36,43,52,55,62],.093,1.41);
chord(20.64,4.56,[38,45,53,57,64,69],.092,.51);
chord(24.11,3.35,[33,45,52,59,62],.078,1.75);
chord(27.64,3.44,[38,45,50,57,64,66],.095,.56);
function tine(t0,note,volume,pan=0,tail=1){
 const f=freq(note);
 for(const [rel,gain,decay] of [[1,.91,1.63],[2.001,.205,1.28],[2.997,.15,.63],[4.015,.034,.35],[5.41,.039,.49],[7.89,.025,.21]]){
   const damp=decay*tail;
   const pitch=f*tau*rel;
   voice(t0,min(7,damp*6.8),volume*gain,pan,.83,t=>{
     const x=pitch*t+.11*sin(t*4.11);
     const env=exp(-t/damp)*smooth(0,.008+.021/rel,t);
     return env*(sin(x)*.68+sin(x*1.0021+.08)*.32);
   })
 }
}
const phrase=[
 [1.435,74,.083,-.18],[2.226,69,.055,.34],[3.82,65,.078,-.43],
 [4.634,72,.084,-.18],[5.824,74,.047,.35],[6.646,69,.044,-.2],[7.021,77,.093,.26],
 [7.825,81,.041,-.34],[8.627,79,.057,.43],[9.827,74,.086,.14],[10.23,76,.054,-.51],[10.640,81,.048,.29],
 [12.024,86,.079,.12],[12.046,69,.082,-.29],[13.46,81,.047,.54],[14.236,76,.043,.19],
 [15.43,74,.078,-.09],[16.224,69,.056,.32],[17.02,65,.073,-.33],[17.823,72,.065,.09],
 [18.221,76,.049,.4],[19.021,79,.063,.17],[19.844,84,.036,-.32],
 [20.863,62,.104,-.12],[20.887,74,.098,.26],[21.265,81,.069,-.46],
 [22.211,77,.045,.36],[23.428,76,.058,.02],[24.238,74,.052,-.37],[25.431,69,.062,.28],
 [26.219,71,.049,.13],[26.636,76,.059,-.22],[27.428,81,.041,-.49],
 [28.21,62,.117,-.14],[28.227,74,.084,.33],[28.267,81,.055,-.25],[29.004,86,.036,.54]
];
for(const note of phrase)tine(...note,note[0]<27?1:1.25);
function lift(t0,pre,post,vol,tone){
 for(const pan of [-.66,.66]){
  let s1=0,s2=0,ph=0;
  voice(t0-pre,pre+post,vol,pan,.62,(t)=>{
   const u=smooth(0,pre,t),inlet=smooth(0,pre,t)**2*smooth(post+pre,pre,t)**3;
   const cut=.018+.27*u*inlet; s1+=cut*(rand()-s1);s2+=.011*(s1-s2);
   ph+=tau*tone*(.52+u*.48)/SR;
   return inlet*((s1-s2)*.49+.078*sin(ph)+.03*sin(ph*1.502)+.025*sin(2.002*ph));
  })
 }
}
lift(.62,.67,1.23,.086,73.4);lift(3.83,1.14,1.65,.066,110);
lift(7.84,2.2,3.01,.082,146.83);lift(12.018,2.35,1.15,.22,220);
lift(17.025,1.9,1.6,.087,146.8);lift(20.91,2.41,2.12,.166,220);
lift(28.08,3.3,1.82,.129,110);
for(const [start,f,v] of [[7.82,49,.09],[12.02,43.65,.125],[20.88,36.71,.155],[28.184,36.71,.18]]){
 voice(start,3.8,v,0,.2,t=>sin(tau*(f*t+1.23*(1-exp(-t*23))))*smooth(0,.021,t)*exp(-t*1.56))
}
// A quiet shutter click.
for(const [at,v] of [[12.01,.13],[12.09,.063],[20.88,.059]]) {
 let smoothNoise=0;voice(at,.17,v,.18,.79,t=>{
   smoothNoise+=.46*(rand()-smoothNoise);
   return (smoothNoise+.21*sin(1597*t)+.18*sin(2446*t))*exp(-t*58)*smooth(0,.002,t)
 })
}
// Dotted eighth-note echo followed by a room with eight delay lines.
const taps=[1657,2081,2633,2833,3169,3659,3911,4339].map(n=>new Float64Array(n));
const damp=new Float64Array(8),delay=round(SR*.6);let lo=0,ro=0;
for(let i=0;i<N;i++){
 if(i>=delay){
   lo+=.18*(B[i-delay]-lo);ro+=.18*(A[i-delay]-ro);
   L[i]+=.145*lo;R[i]+=.145*ro;A[i]+=.34*lo;B[i]+=.34*ro;
 }
 let mean=0;
 for(let j=0;j<8;j++){
   const buf=taps[j],v=buf[i%buf.length];
   damp[j]+=.46*(v-damp[j]);mean+=damp[j]*.25;
 }
 for(let j=0;j<8;j++){
   const buf=taps[j];
   buf[i%buf.length]=(damp[j]-mean)*.847+(j%2?A[i]:B[i])*(j%3===0?-.32:.32)
 }
 L[i]+=.27*(damp[0]+damp[3]-damp[5]+damp[6]);
 R[i]+=.27*(damp[1]-damp[2]+damp[4]+damp[7]);
}
const pcm=Buffer.alloc(N*4);let top=0,energy=0;
for(let i=0;i<N;i++){
 const env=smooth(0,.5,i/SR)*smooth(33.97,31.72,i/SR);
 const l=.87*tanh(1.94*L[i])*env,r=.87*tanh(1.94*R[i])*env;
 pcm.writeInt16LE(round(32767*l),4*i);pcm.writeInt16LE(round(32767*r),4*i+2);
 energy+=(l*l+r*r)*.5;top=max(top,abs(l),abs(r));
}
const out = require('node:path').join(__dirname, 'out');
fs.mkdirSync(out, {recursive:true});
fs.writeFileSync(require('node:path').join(out, 'score.pcm'), pcm);
console.log('Peak',20*Math.log10(top),'RMS',10*Math.log10(energy/N));
