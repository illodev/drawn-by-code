// ANGIO / Drawn by Code
// illodev × Codex
// A branching network with contrast arrival times on a curved retinal surface.
// Retinal map after “Fluorescein angiography” by L. Bacud (CC BY-SA 3.0).
globalThis.AngioFilm=(()=>{
const {min,max,sin,cos,PI,exp,sqrt,floor,abs,hypot}=Math;
const clamp=t=>max(0,min(1,t));
function s(a,b,t){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const mix=(a,b,t)=>a+(b-a)*t;
function rng(seed) {return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function path(keys,t){
 let i=0;
 while(i+2<keys.length && t>keys[i+1][0])i++;
 const a=keys[max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[min(i+2,keys.length-1)];
 const dt=c[0]-b[0],x=clamp((t-b[0])/dt);
 return b.slice(1).map((_,k)=>{
   const j=k+1;
   let m=dt*(c[j]-a[j])/(c[0]-a[0]),n=dt*(d[j]-b[j])/(d[0]-b[0]);
   if((b[j]-a[j])*(c[j]-b[j])<=0)m=0;
   if((d[j]-c[j])*(c[j]-b[j])<=0)n=0;
   return mix(b[j],c[j],x*x*(3-2*x)) + x*(1-x)*((1-x)*m-x*n);
 });
}
// x, y, field height, roll, pitch
const lens=[[0,445,355,36,-.25,.84],[1.75,406,389,45,-.10,.81],
 [3.7,349,408,71,.22,.59],[5.3,315,385,123,.36,.38],[7.5,340,330,247,.16,.29],
 [10.5,365,254,412,-.035,.13],[12.35,383,240,439,-.065,.055],
 [14.2,393,240,419,-.054,0],[16,369,268,523,-.02,0],[18.6,354,290,931,0,0]];
function camera(t){
 const [x,y,H,angle,pitch]=path(lens,t),micro=1-s(13,18,t);
 return [x+micro*.8*sin(.88*t),y+micro*.54*sin(2*t),H,angle,pitch]
}
function graph(){
 const tree=Angio.build(RetinaBacud,{seed:8,spacing:4.7,rounds:68});
 const data=[], r=rng(712), fibers=[];
 for(const n of tree.nodes) {
   const p=n.parent;
   n.z= n.guide?0:(p.z-.2-(p.guide?r()*2:0));
   n.X=n.x+.60*sin(n.y*.092+n.x*.077)+.22*cos(n.x*.27+n.y*.196);
   n.Y=n.y+.70*sin(n.x*.13+n.y*.054)+.21*cos(n.y*.31);
   n.R=n.guide ? (n.width||7.2)*.49 : n.radius*.73;
 }
 // Round the skeleton while preserving tangent directions at forks.
 const runs={};
 for(const p of tree.nodes) {
   let best=-1.05;p.next=null;
   for(const n of p.children){
     const same=n.track===p.track?3:0;
     const dot=p.parent ? ((n.X-p.X)*(p.X-p.parent.X)+(n.Y-p.Y)*(p.Y-p.parent.Y))/(n.length*p.length+.1):0;
     const weight=dot+same+.11*n.R;
     if(weight>best){best=weight;p.next=n}
   }
 }
 for(const n of tree.nodes){
   const p=n.parent;if(!p) continue;
   const g=n.guide?1:0;
   const a=p.parent&&p.next===n?p.parent:p,d=n.next||n;
   const r0=p.next===n && p.parent ? min(n.R*1.37,p.R) : n.R;
   const luminosity=g?(.62+.52*n.density/43):.38+.17*min(1,n.R);
   let start={...p,R:r0};
   const steps=n.detail?2:5;
   for(let j=1;j<=steps;j++) {
     const f=j/steps;
     function curve(key){
       const u=(n[key]-a[key])*.51,v=(d[key]-p[key])*.51;
       return mix(p[key],n[key],f*f*(3-2*f))+f*(1-f)*((1-f)*u-f*v);
     }
     const end={X:curve('X'),Y:curve('Y'),z:curve('z'),R:mix(r0,n.R,f),arrival:mix(p.arrival,n.arrival,f)};
     data.push(start.X,start.Y,start.z,start.R,end.X,end.Y,end.z,end.R,start.arrival,end.arrival,luminosity,g);
     if(n.track)(runs[n.track]??=[]).push([start,end]);
     start=end;
   }
 }
 // Give particles continuous paths and scale their radii to each vessel.
 for(const id of ['inf','lowerInner','i1','i2','i3','i12','upperInner','sup','innerA','innerB','mid1','s23','s8','nasal1','nasal6','s7']) {
   const points=runs[id];
   let segments=[],length=0;
   for(const [p,node] of points) {
     const dx=node.X-p.X,dy=node.Y-p.Y,l=hypot(dx,dy);
     segments.push({p,node,offset:length,l,dx,dy});length+=l;
   }
   const seeds=Array.from({length:Math.ceil(length*points[0][1].R*1.3)},()=>{
     const d=(r()+r()-1)*.84;
     return [r()*length,d,(24+10*r())*(1-d*d),.06+.21*r()**3,.34+.64*r()];
   });
   fibers.push({segments,length,seeds});
 }
 const motes=Array.from({length:4400},()=>[r()*736,r()*600,r()*66-38,r()*.26+.045,r(),r()*2*PI]);
 return {data:Float32Array.from(data),fibers,motes};
}
function tracers(model,t,arr){
 let count=0;
 function add(x,y,z,sz,power,arrival,kind){
   arr[count++]=x;arr[count++]=y;arr[count++]=z;arr[count++]=sz;
   arr[count++]=power;arr[count++]=arrival;arr[count++]=kind;
 }
 for(const f of model.fibers){
   const {segments,length,seeds}=f;
   for(const [offset,drift,velocity,size,power] of seeds) {
     let d=(offset+t*velocity+length)%length;
     let j=min(segments.length-1,floor(d*segments.length/length));
     while(j>0 && segments[j].offset>d)j--;
     while(j+1<segments.length && segments[j+1].offset<=d)j++;
     const {p,node,offset:start,l,dx,dy}=segments[j],u=(d-start)/l;
     const r=node.R*drift/l;
     add(p.X+dx*u-r*dy,p.Y+dy*u+r*dx,.39,size,power*s(0,6,d)*s(0,6,length-d),mix(p.arrival,node.arrival,u),1)
   }
 }
 for(const [x,y,z,sz,p,ph] of model.motes){
   add(x+sin(ph+.37*t)*3.2,y+sin(ph+.5*t)*2.1,z,sz*(1+p),.04+.24*p,.0,0);
 }
 return count/7
}
function titles(){
 const c=document.createElement('canvas');c.width=3840;c.height=2160;
 const g=c.getContext('2d');g.scale(2,2);
 g.strokeStyle='white';g.fillStyle='white';g.lineJoin='round';g.lineCap='square';
 const center=501;
 function line(pts,w=10) {
   g.lineWidth=w;g.beginPath();for(const [x,y] of pts)g.lineTo(x,center+y);g.stroke()
 }
 // The iris at x = 1410 forms the last letter.
 line([[470,78],[540,-78],[544,-78],[614,78]]);
 line([[501,19],[583,19]],8);
 line([[700,78],[700,-78],[702,-78],[829,78],[831,78],[831,-78]]);
 g.beginPath();g.lineWidth=10;g.arc(1006,center,80,-.23*PI,-2*PI+.17*PI,true);g.stroke();
 line([[1075,41],[1075,5],[1014,5]],9);
 line([[1202,-78],[1202,78]],10);
 function track(word,y,size,space,color='white',weight='400'){
   g.font=weight+' '+size+'px Lato, Arial, sans-serif';g.fillStyle=color;
   let x=960-(g.measureText(word).width+space*(word.length-1))/2;
   for(const l of word){g.fillText(l,x,y);x+=g.measureText(l).width+space}
 }
 track('DRAWN BY CODE',696,23,11,'white','500');
 track('illodev  ×  Codex',774,37,1.15,'white','500');
 track('Retinal study after L. Bacud, Fluorescein angiography (2007)   ·   CC BY-SA 3.0',977,21,.3);
 return c
}
const base=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 res;
uniform float time;
uniform vec4 cam;
uniform float tilt;
// Optional live controls. A zero width selects the original film exposure.
uniform vec4 lab;
uniform sampler2D randomTex;
const float PI=3.141592654;
const float TAU=6.283185307;
float sat(float v){return clamp(v,0.,1.);}
float ease(float a,float b,float v){float r=sat((v-a)/(b-a));return r*r*(3.-2.*r);}
float sq(float a){return a*a;}
float bell(float x){return exp(-x*x);}
float noise(vec2 p){return textureLod(randomTex,p/512.,0.).r;}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float beat(float t){
 float f=fract((t-.58)*1.25);
 return bell((f-.07)*12.)+.48*bell((f-.395)*15.);
}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float heightAt(vec2 xy){vec2 p=(xy-vec2(354.,290.))/368.;return -38.*dot(p,p);}
vec4 project(vec3 p){
 vec2 a=turn(cam.w)*(p.xy-cam.xy);
 float z=heightAt(p.xy)-heightAt(cam.xy)+p.z;
 vec2 b=turn(tilt)*vec2(a.y,z);
 float h=cam.z-b.y*.37;
 float scale=res.y/max(.5,h);
 return vec4(vec2(a.x,b.x)*scale+res*.5,scale,b.y/cam.z);
}
float progress(float arrival){return (lab.x>0.?lab.z:time)+.83-11.65*arrival;}
float front(float a){
 float t=progress(a);
 float pulse=beat(time-a*1.42);
 float highlight=bell((t-.22)/.405);
 return .016+ease(-.22,.19,t)*(.565+.125*pulse+.50*highlight+.17*bell((time-7.94-a*2.9)*3.));
}
`;
const quad=`
out vec2 uv;
void main(){
 vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=vec2(a.x,1.-a.y);gl_Position=vec4(2.*a-1.,0.,1.);
}`;
const vessels=`
layout(location=0) in vec4 A;
layout(location=1) in vec4 B;
layout(location=2) in vec4 T;
flat out vec4 pa;flat out vec4 pb;flat out vec4 shape;flat out float def;
void main(){
 vec4 a=project(A.xyz),b=project(B.xyz);
 pa=vec4(a.xy,a.z*A.w,T.x);pb=vec4(b.xy,b.z*B.w,T.y);
 if(lab.x>0.){pa.z*=lab.x;pb.z*=lab.x;}
 shape=vec4(T.zw, A.w,B.w);
 def=min(30.,abs(a.w)*(.5+16.*ease(300.,52.,cam.z)));
 vec2 v=normalize(b.xy-a.xy+vec2(.0001)),w=vec2(-v.y,v.x);
 float edge=gl_VertexID<2?-1.:1., side=(gl_VertexID%2==0)?-1.:1.;
 float r=max(pa.z,pb.z)*1.18+3.+def*2.;
 vec2 px=(edge<0.?a.xy:b.xy)+r*(v*edge+w*side);
 gl_Position=vec4((px/res*2.-1.)*vec2(1.,-1.),0.,1.);
 if(max(a.z,b.z)>=res.y*.45)gl_Position=vec4(-3.);
}`;
const lumen=`
flat in vec4 pa;flat in vec4 pb;flat in vec4 shape;flat in float def;
out vec4 color;
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec2 d=pb.xy-pa.xy;float along=sat(dot(p-pa.xy,d)/max(.0001,dot(d,d)));
 vec4 center=mix(pa,pb,along);
 float arrival=center.w;
 float r=center.z*(1.+.035*beat(time-arrival*1.42));
 float dd=length(p-center.xy);
 float blur=def+.61+.04*r;
 if(dd>r+blur*1.6)discard;
 float v=dd/max(.44,r), yy=dot(p-center.xy,normalize(vec2(-d.y,d.x)+vec2(.0001)))/max(.44,r);
 float gate=front(arrival);
 float profile=ease(r+blur,r-blur,dd)*min(1.,r/(.69*blur+.15));
 float rim=bell((dd-.85*r)/(.068*r+blur));
 float vol=sqrt(max(0.,1.-v*v));
 float macro=ease(260.,56.,cam.z);
 float velocity=.037-.012*yy*yy;
 vec2 sampleP=vec2((arrival-time*velocity)*530.,yy*5.);
 float body=.46*noise(sampleP)+.34*noise(sampleP*vec2(3.2,2.4))+.2*noise(sampleP*18.);
 float fine=macro*(body-.5);
 float signal=gate*shape.x*profile*(.33+.65*vol+fine*.81);
 float blood=gate*shape.x*profile*(.92+fine*.24);
 color=vec4(signal+.084*rim*gate,blood,.52*rim*gate*shape.x,arrival);
}`;
const pointVert=`
layout(location=0) in vec4 V;
layout(location=1) in vec3 F;
out vec3 pulse;
void main(){
 vec4 p=project(V.xyz);
 float blur=min(36.,abs(p.w)*24.)*ease(420.,50.,cam.z);
 float radius=p.z*V.w;
 float w=clamp(radius*2.+1.8+blur,1.,68.);
 gl_Position=vec4((p.xy/res*2.-1.)*vec2(1.,-1.),0.,1.);
 gl_PointSize=w;
 float power=F.x*(.6+.4*ease(120.,40.,cam.z))*min(1.,1.9*radius)*(.45+.55*radius/max(.01,w*.5));
 pulse=vec3(power*(F.z>.5?front(F.y):1.),blur/w,F.z);
}`;
const pointFrag=`
in vec3 pulse;out vec4 color;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float e=mix(exp(-4.3*r*r),ease(1.,.66,r)*.64,pulse.y);
 color=vec4(pulse.x*e,pulse.z*pulse.x*e,0.,1.);
}`;
const composite=`
in vec2 uv;
uniform sampler2D vesselsTex;
uniform sampler2D sparksTex;
uniform sampler2D fundus;
uniform sampler2D type;
uniform vec4 eye;
uniform vec2 viewport;
out vec4 color;
float fbm(vec2 x){
 return noise(x)*.39+noise(x*2.08)*.27+noise(x*4.12)*.18+noise(x*8.15)*.1+noise(x*16.72)*.06;
}
vec3 fire(float x){
 vec3 e=vec3(3.35,1.14,.42);
 vec3 c=1.-exp(-e*max(0.,x)*vec3(1.,.54+.53*x,.14+.41*x*x));
 return c;
}
vec3 glass(vec2 p,float q,float t){
 // Corneal reflections sit in front of the iris fibres.
 float r=length(p);
 vec2 a=turn(-.37+.08*sin(.9*t))*(p+vec2(.26+.105*sin(.68*t),.30+.035*cos(1.37*t)));
 a.y-=.91*sq(a.x);
 vec2 b=abs(a);
 float panel=ease(.19,.168,b.x)*ease(.082,.064,b.y);
 panel*=.67+.33*ease(.013,.029,abs(a.x+.04));
 float sm=bell(length(vec2(a.x*1.6,a.y*3.1))/.53);
 vec2 u=(p+vec2(.32+.09*sin(.68*t),.27));
 float pt=bell(length(u)/.041)+.42*bell(length(u-vec2(.089,-.052))/.016);
 float grazing=bell((r-.816)/.023)*bell((p.y-.50)/.26)*ease(.0,.48,p.x);
 vec3 c=vec3(.69,.86,1.)*(panel*.34*ease(.2,-.1,a.x)+sm*.137+pt*.84+grazing*.37);
 return c*ease(16.9,19.5,t)*ease(27.,24.6,t);
}
vec3 iris(vec2 p,float pupil,float t){
 float r=length(p);
 if(r>1.09||r<pupil*.96)return vec3(0.);
 vec2 dir=normalize(p);
 float a=atan(p.y,p.x)/TAU+.5;
 float v=(r-pupil)/(1.-pupil);
 float side=noise(dir*6.17+vec2(34.,8.));
 float sector=noise(dir*17.53+vec2(58.,5.));
 float gather=noise(dir*41.17+vec2(15.,3.));
 float vein=noise(dir*77.89);
 float broad=side*.51+sector*.31+gather*.18;
 float ring=.21+.28*(broad-.5)+.095*(vein-.5);
 float ripple=ring+.085*(noise(dir*47.)-.4);
 float d=(v-ring);
 float w=fbm(dir*(5.+2.*v)+vec2(5.,29.));
 float z=v+.08*(side-.5)+.018*(sector-.5)+.014*(w-.5);
 float y=a*512.+6.2*(w-.5)+3.6*(noise(dir*12.+v*2.5)-.5)
            +1.1*(noise(dir*49.+vec2(3.25*v,0.))-.5);
 float fiber0=noise(vec2(y,z*2.));
 float fiber1=noise(vec2(y*2.+1.5*fiber0,z*4.+9.));
 float fiber2=noise(vec2(y*4.+fiber1,z*6.+52.));
 float fiber3=noise(vec2(y*8.+fiber2,v*21.+5.));
 float cord=sin(PI*(y*2.+1.5*fiber1+.55*fiber0+.21*fiber3));
 float bundle=fiber0*.35+fiber1*.33+fiber2*.23+fiber3*.09;
 float thin=pow(max(0.,cord),6.)*fiber1;
 float luminous=pow(sat(bundle-.04+.29*thin+.097*fiber3),1.86);
 float crack=noise(vec2(y+2.*sin(v*10.),v*11.))*noise(vec2(y*.0+a*512.,v*5.+9.));
 float pit=ease(.44,.8,crack)*bell((v-ripple)/.16);
 float fold=sin(124.*z+2.5*sector+1.6*noise(vec2(73.,z*14.))+13.*broad);
 float margin=ease(-.01,.035,v+.017*(gather-.55));
 float rings=ease(.4,.69,v)*(.27*pow(sat(.5+.5*fold),4.)+.18*pow(sat(cos(181.*z+2.*broad)),7.));
 vec3 teal=mix(vec3(.085,.20,.235),vec3(.285,.52,.52),side);
 vec3 silver=vec3(.46,.69,.74);
 vec3 copper=vec3(.9,.475,.17);
 float gold=ease(.36,.014,d+.12*(fiber1-.5))*.89;
 vec3 tint=mix(teal,copper,gold);
 vec3 c=tint*(.08+1.76*luminous+.49*thin+.14*sector);
 c+=silver*pow(sat(1.-abs(d)*17.),2.)*(.25+.71*fiber3)*(.5+gather);
 c+=copper*bell((d+.025)/.091)*(.18+.41*fiber2);
 c+=mix(teal,silver,.4)*.43*pow(fiber2,5.)*sat((v-.13)*5.);
 c*=.93+(.5-broad)*.68-rings;
 c*=1.-.94*pit;
 c*=ease(1.018,.76+.12*side,r+.022*(sector-.5))*(.66+.34*ease(-.62,.39,p.y));
 float sh=bell((p.y+.57)/.40);
 c*=.98-.40*sh;
 c*=margin*(.28+.72*ease(-.008,.105,v));
 c+=vec3(.36,.58,.67)*bell((r-.951)/.036)*(.04+.15*side);
 c*=.91+.13*sin(t*.63)+.25*bell((t-21.1)/.32);
 return max(c,vec3(0.));
}
vec3 retina(vec2 point){
 vec2 at=vec2(uv.x,1.-uv.y);
 vec4 sig=textureLod(vesselsTex,at,0.);
 float luma=sig.x;
 float g2=textureLod(vesselsTex,at,1.9).x;
 float g3=textureLod(vesselsTex,at,3.8).x;
 float g5=textureLod(vesselsTex,at,5.65).x;
 float g8=textureLod(vesselsTex,at,7.65).x;
 vec2 sparks=textureLod(sparksTex,at,0.).rg;
 float sparks2=textureLod(sparksTex,at,3.45).x;
 float sparks3=textureLod(sparksTex,at,6.).x;
 vec2 ray=point*cam.z;
 ray.y=ray.y/max(.3,cos(tilt));
 vec2 coord=cam.xy+turn(-cam.w)*ray;
 vec2 d=coord-vec2(531.,226.);
 vec2 r=coord-vec2(354.,290.);
 float radius=length(r);
 float optical=length(d*vec2(1.,1.16));
 float field=ease(359.4,355.,radius);
 vec2 polar=normalize(d+vec2(.0001));
 float bands=fbm(polar*247.+optical*.012);
 float coarse=fbm(coord*.084);
 float cells=fbm(coord*1.18);
 float granular=noise(coord*4.32);
 float tiny=pow(sat((cells-.61)*4.7),2.);
 float fibrous=(.72*bands+.28*noise(coord*.19));
 float flicker=beat(time);
 float flash=lab.x>0.?0.:bell((time-11.84)/.46);
 float halo=g2*.35+g3*.38+g5*.77+g8*.84;
 float tissue=(.27*coarse+.22*cells+.35*fibrous+.13*granular+.03*tiny);
 float under=ease(.2,5.,time)*.082+(.11+.19*coarse)*g5;
 float disc=exp(-sq(optical/44.))*(.53+.22*flicker)+.28*exp(-optical/112.);
 float macula=1.-.85*exp(-sq(length(coord-vec2(323.,241.))/65.));
 float background=under*(.08+1.53*tissue)*macula;
 background+=.12*disc;
 float e=background+disc*(.37+1.24*fibrous)+luma*.84+halo*.61+sig.z*.20;
 e+=.7*sparks.x+.4*sparks2+1.6*sparks3;
 e+=.064*tiny*(.16+g3+smoothstep(.0,1.,luma));
 e*=.91+.15*bands+.14*(coarse-.5)+.024*(granular-.5);
 e*=.76+.08*ease(2.,6.,time)+.5*flash+.14*bell((time-8.3)/.37);
 vec3 c=fire(e);
 c+=vec3(.08,.15,.13)*sparks.y;
 c+=vec3(.02,.009,.009)*tissue;
 c*=.45+.55*ease(365.,241.,radius);
 // Expose the same geometry through the fluorescence detector.
 vec3 base=texture(fundus,coord/vec2(736.,600.)).rgb;
 float inv=ease(52.,31.,optical);
 float grey=dot(base,vec3(.29,.64,.07));
 float dark=ease(.87,.41,grey);
 float fog=(.12*g3+.04*g5+.017*g8);
 float y=max(0.,(grey-.118)*1.14+sig.y*mix(.40,-.23,inv)+fog+.105*(tissue-.5)+.038*(coarse-.5));
 vec3 blue=vec3(.71,.91,1.)*y+vec3(.28,.11,.015)*y*y;
 blue+=.02*vec3(.5,.82,1.)+sparks.x*.2;
 float silver=ease(11.45,12.58,time)*ease(17.37,15.25,time);
 if(lab.x>0.) {
   if(lab.y>1.5)return vec3(.96,.59,.31)*(luma+halo*.29+sparks.x*.4)*lab.w*field;
   silver=lab.y;
 }
 c=mix(c,blue,silver);
 float pulse=lab.x>0.?0.:bell((time-12.024)/.121);
 c+=vec3(.73,.83,.88)*pulse*(.25+.47*disc+2.*g5);
 if(lab.x>0.)c*=lab.w;
 c*=field*(.92+.08*ease(357.,230.,radius));
 return c;
}
void main(){
 float t=lab.x>0.?9.:time;
 vec2 p=(uv-.5)*vec2(res.x/res.y,1.);
 vec2 q=(p-eye.xy)/eye.z;
 float r=length(q);
 float pupil=eye.w;
 vec3 rgb=vec3(.0);
 if(t<21.1) rgb=retina(p)*(1.-ease(17.02,20.32,t));
 if(t>14.75){
   vec3 shell=iris(q,pupil,t);
   vec3 cover=glass(q,pupil,t);
   float appear=ease(15.,18.,t);
   float edge=ease(pupil-.021,pupil+.009,r);
   rgb=mix(rgb,shell,edge*appear)+cover;
   rgb+=vec3(.86,.43,.105)*bell((r-pupil)/.018)*.16*appear*ease(23.,19.5,t);
 }
 float vignette=1.-.42*dot(p*vec2(.86,1.26),p*vec2(.86,1.26));
 rgb*=mix(vignette,1.,ease(24.,28.,t));
 float exposure=ease(0.,.85,t);
 rgb=rgb*exposure;
 if(t>24.) {
   float t1=ease(25.7,28.27,t);
   float edge=ease(27.29,28.72,t);
   float s=length(q);
   vec3 ink=vec3(1.,.956,.86);
   float arc=ease(.073,.042,abs(s-.924));
   float halo=.23*bell((s-.923)/.087)+.085*bell((s-.91)/.26);
   vec3 glow=ink*arc+vec3(1.,.58,.22)*halo;
   rgb=rgb*(1.-edge*.54)+glow*edge;
   vec2 tc=p/vec2(16./9.,1.)+.5;
   float letter=texture(type,tc).a;
   float spill=textureLod(type,tc,4.7).a;
   float rate=ease(26.73,28.22,t-1.42*(uv.x-.24));
   if(tc.y>.811)rate=ease(29.48,30.36,t)*.68;
   else if(tc.y>.672)rate=ease(28.75,29.58,t)*.97;
   else if(tc.y>.57)rate=ease(28.1,29.3,t)*.85;
   else rate*=ease(25.,27.72,t)*(tc.x>.59?ease(27.76,28.56,t):1.);
   rgb+=(ink*letter+vec3(1.,.50,.19)*spill*.18)*rate;
 }
 float grain=hash(gl_FragCoord.xy+floor(time*24.+.5)*vec2(4.09,71.81))-.5;
 float grain2=hash(vec2(gl_FragCoord.yx+7.)+floor(time*24.+.5)*21.73)-.5;
 float luma=dot(rgb,vec3(.25,.55,.2));
 float stock=.008+.041*ease(.0,.23,luma)+.021*bell((time-14.)/2.);
 rgb+=mix(vec3(.012,.008,.010),vec3(.005,.012,.017),ease(10.,17.,t))*(1.-sat(luma));
 rgb+=stock*(grain+grain2*.62);
 rgb*=ease(33.83,32.52,t)*ease(0.,.5,t);
 color=vec4(clamp(rgb,0.,1.),1.);
}
`;
function make(width,height,canvas,{credits=true}={}){
 const c=canvas||document.createElement('canvas');
 c.width=width;c.height=height;
 const gl=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,depth:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 2 is unavailable');
 function program(vertex,frag) {
   const p=gl.createProgram();
   for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
     const sh=gl.createShader(kind);gl.shaderSource(sh,base+src);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
     gl.attachShader(p,sh)
   }
   gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const u={};gl.useProgram(p);
   for(const s of ['cam','tilt','time','res','eye','lab'])u[s]=gl.getUniformLocation(p,s);
   gl.uniform2f(u.res,width,height);
   ['randomTex','vesselsTex','sparksTex','fundus','type'].forEach((n,j)=>gl.uniform1i(gl.getUniformLocation(p,n),j));
   return {id:p,u}
 }
 const volume=program(vessels,lumen), glints=program(pointVert,pointFrag), output=program(quad,composite);
 function texture(index,source,repeat=false) {
   const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+index);gl.bindTexture(gl.TEXTURE_2D,tex);
   if(index===0)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,source);
   else if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
   gl.generateMipmap(gl.TEXTURE_2D);
   if(!source){
     const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
     gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
     if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer');
     return f;
   }
 }
 const model=graph(),random=rng(9812);
 texture(0,Uint8Array.from({length:512*512},()=>floor(random()*256)),true);
 const f1=texture(1),f2=texture(2);
 const bg=document.createElement('canvas');bg.width=736;bg.height=600;
 const calibration=RetinaStudy({px:[736,600],fps:24},8);
 calibration.render(bg.getContext('2d'),'retina',{vessels:0,texture:0});
 texture(3,bg);texture(4,credits ? titles() : document.createElement("canvas"));
 const mesh=gl.createVertexArray();gl.bindVertexArray(mesh);
 const raw=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,raw);gl.bufferData(gl.ARRAY_BUFFER,model.data,gl.STATIC_DRAW);
 for(let j=0;j<3;j++){
   gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,48,j*16);gl.vertexAttribDivisor(j,1)
 }
 const pts=new Float32Array(7*(model.motes.length+model.fibers.reduce((m,f)=>m+f.seeds.length,0)));
 const pmesh=gl.createVertexArray();gl.bindVertexArray(pmesh);
 const dots=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dots);gl.bufferData(gl.ARRAY_BUFFER,pts.byteLength,gl.DYNAMIC_DRAW);
 for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===0?4:3,gl.FLOAT,false,28,j*16)}
 gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.viewport(0,0,width,height);
 function expose(t,weight,options){
   const cam=options?.camera ?? camera(t);
   function use(p){
    gl.useProgram(p.id);
    gl.uniform4fv(p.u.lab,options?.exposure ?? [0,0,0,0]);
    gl.uniform1f(p.u.time,t);gl.uniform4f(p.u.cam,...cam.slice(0,4));gl.uniform1f(p.u.tilt,cam[4]);
   }
   if(options || t<21.12) {
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.blendEquation(gl.MAX);
    use(volume);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(mesh);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,model.data.length/12);
    gl.activeTexture(gl.TEXTURE1);gl.generateMipmap(gl.TEXTURE_2D);
    gl.blendEquation(gl.FUNC_ADD);
    use(glints);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f2);gl.clear(gl.COLOR_BUFFER_BIT);
    const count=tracers(model,t,pts);
    gl.bindVertexArray(pmesh);gl.bindBuffer(gl.ARRAY_BUFFER,dots);gl.bufferSubData(gl.ARRAY_BUFFER,0,pts);
    gl.drawArrays(gl.POINTS,0,count);
    gl.activeTexture(gl.TEXTURE2);gl.generateMipmap(gl.TEXTURE_2D);
    gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   }
   use(output);
   const iris=path([[0,2.1,.52],[15,1.66,.52],[16,1.36,.51],[18,.88,.48],[19.85,.733,.443],
    [20.68,.707,.47],[21.5,.673,.245],[22.7,.64,.291],[24.4,.603,.34],[25.4,.554,.322],
    [26.65,.346,.30],[28.48,.0803,.39],[34,.0803,.39]],t);
   const pull=s(25.15,28.5,t);
   gl.uniform4f(output.u.eye,pull*450/1080,-pull*39/1080,iris[0],iris[1]);
   if(weight<1){
     gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendColor(0,0,0,weight);
     gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
   }
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);
 }
 function draw(t,samples=1,options){
   if(t>=28.8)samples=1;
   for(let j=0;j<samples;j++)expose(t+((j+.5)/samples-.5)*.57/24,1/(j+1),options);
   return c
 }
 return {draw,gl,canvas:c}
}
return {make,camera};
})();
