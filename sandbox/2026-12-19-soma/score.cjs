// SOMA · The beating heart. Synthetic chamber score, stereo 48 kHz, 72 BPM.
const fs=require('node:fs');
const {abs,sin,cos,exp,PI,tanh,sqrt,min,max,round}=Math;
const SR=48000, tau=2*PI, duration=25, N=duration*SR;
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
for(let i=0;i<29;i++){
 const t=.544+5*i/6;
 const intensity=(.39+.135*cos(t*.85))*(1-.45*smooth(11.9,14.4,t))*(1-.52*smooth(17.,18.1,t));
 heart(t,intensity,false);heart(t+.24+.009*rand(),.72*intensity,true)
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
chord(-.78,4.12,[33,45,52,59],.063,1.85);
chord(3.21,3.54,[29,41,48,57,64],.074,1.73);
chord(6.41,3.66,[26,38,53,60,64],.087,1.84);
chord(9.78,3.16,[33,40,52,59,65],.073,1.67);
chord(12.7,3.33,[28,40,47,55,62,69],.083,1.12);
chord(16.55,3.98,[29,41,48,57,64,69],.082,1.89);
chord(19.88,2.0,[31,43,50,59,65],.068,1.35);
chord(21.54,2.86,[33,45,52,59,64,69],.072,.74);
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
 [2.208,76,.065,-.19],[3.038,71,.046,.33],[3.874,69,.063,-.4],
 [5.548,64,.053,.27],[6.378,72,.084,-.23],[7.208,76,.048,.12],[8.045,77,.073,-.1],[8.878,81,.065,.37],
 [10.546,76,.085,.11],[11.375,71,.047,.31],[11.792,69,.064,-.3],
 [13.04,79,.082,.13],[14.707,76,.097,-.31],[15.545,71,.038,.34],
 [17.345,69,.08,-.32],[17.545,81,.07,.29],[18.79,76,.065,-.33],
 [19.72,72,.055,.17],[20.56,71,.073,.12],
 [21.54,57,.12,-.14],[21.575,69,.08,.23],[21.628,76,.067,-.17],[22.38,83,.041,.3]
];
for(const note of phrase)tine(...note,note[0]<21?1:1.32);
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
lift(.56,.54,1.23,.092,55);
lift(4.05,2.81,1.55,.089,110);
lift(8.67,2.56,2.2,.118,146.83);
lift(11.84,1.44,.68,.149,110);
lift(14.65,2.08,1.22,.111,146.8);
lift(17.39,1.62,2.13,.221,220);
lift(18.9,1.78,3.14,.087,110);
lift(21.8,1.65,1.5,.123,165);
for(const [start,f,v] of [[.52,55,.10],[8.82,36.71,.12],[11.8,55,.09],[17.49,43.65,.145],[21.54,55,.154]]){
 voice(start,3.8,v,0,.2,t=>sin(tau*(f*t+1.23*(1-exp(-t*23))))*smooth(0,.021,t)*exp(-t*1.56))
}
// Pulse-synchronised dotted eighth echo and an eight-line feedback delay.
const taps=[1657,2081,2633,2833,3169,3659,3911,4339].map(n=>new Float64Array(n));
const damp=new Float64Array(8),delay=round(SR*.625);let lo=0,ro=0;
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
 const env=smooth(0,.5,i/SR)*smooth(24.994,23.28,i/SR);
 const l=.87*tanh(1.94*L[i])*env,r=.87*tanh(1.94*R[i])*env;
 pcm.writeInt16LE(round(32767*l),4*i);pcm.writeInt16LE(round(32767*r),4*i+2);
 energy+=(l*l+r*r)*.5;top=max(top,abs(l),abs(r));
}
fs.writeFileSync('score.pcm',pcm);console.log('Peak',20*Math.log10(top),'RMS',10*Math.log10(energy/N));
