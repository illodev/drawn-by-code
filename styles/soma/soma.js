// SOMA 01 · Drawn by Code. Geometry adapted from Human Reference Atlas v1.3.
// K. Browne and H. Schlehlein 2024. Heart and Blood Vasculature, Female.
// CC BY 4.0, doi:10.48539/HBM449.SHRV.225 and doi:10.48539/HBM322.KKFC.394.
globalThis.Soma = (()=>{
const {sin,cos,min,max,PI,sqrt,exp,abs,hypot}=Math;
const clamp=t=>max(0,min(1,t));
function s(a,b,t){const p=clamp((t-a)/(b-a)); return p*p*(3-2*p)}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
async function decode(data) {
 const bin=Uint8Array.from(atob(data.trim()),v=>v.charCodeAt(0));
 const src=new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'));
 const r=new DataView(await new Response(src).arrayBuffer());
 let ix=0; const uint=()=>{ix+=4;return r.getUint32(ix-4,true)}
 const models=[],count=uint();
 for(let j=0;j<count;j++){
  const id=uint(),n=uint(),m=uint();
  function arr(N,Type,K) {
   const a=new Type(3*N);
   for(let j=0;j<3;j++){
    let last=0;
    for(let i=0;i<N;i++){last+=r.getInt16(ix,true);ix+=2;a[3*i+j]=last*K}
   }return a
  }
  const p=arr(n,Float32Array,1/16),f=arr(m,Uint32Array,1);
  const a=Float32Array.from(new Uint8Array(r.buffer,ix,n),v=>v/255);ix+=n;
  models.push({id,p,f,a});
 }
 return models;
}
// Split each face into four triangles. Each midpoint is evaluated only once.
function refine(mesh) {
 let {id,p,f,a}=mesh;
 const n=p.length/3, edge=new Map(),add=new Float32Array(p.length),num=new Uint16Array(n);
 const pt=new Float32Array(p.length+f.length*3),att=new Float32Array(n+f.length),fs=new Uint32Array(f.length*4);
 pt.set(p);att.set(a);
 let count=n;
 function mid(x,y,w) {
  const key=min(x,y)*n+max(x,y);
  let u=edge.get(key);
  if(u===undefined){
   u=count++;edge.set(key,u);
   for(let k=0;k<3;k++){
    pt[3*u+k]=(p[3*x+k]+p[3*y+k])*.5;
    add[3*x+k]+=p[3*y+k];add[3*y+k]+=p[3*x+k];
   }
   att[u]=(a[x]+a[y])/2;
   num[x]++;num[y]++;
   edge.set(-key-1,w)
  }else{
   const z=edge.get(-key-1);
   for(let k=0;k<3;k++)pt[3*u+k]+=.115*(p[3*w+k]+p[3*z+k]-p[3*x+k]-p[3*y+k]);
  }
  return u
 }
 for(let i=0;i<f.length;i+=3){
  const u=f[i],v=f[i+1],w=f[i+2],x=mid(u,v,w),y=mid(v,w,u),z=mid(w,u,v);
  fs.set([u,x,z,x,v,y,z,y,w,x,y,z],i*4);
 }
 for(let i=0;i<n;i++)if(num[i]>3)for(let k=0;k<3;k++){
  const h=3*i+k;pt[h]+=.29*(add[h]/num[i]-p[h]);
 }
 return {id,p:pt.subarray(0,count*3),f:fs,a:att.subarray(0,count)}
}
function normals(p,f){
 const out=new Float32Array(p.length);
 for(let i=0;i<f.length;i+=3){
  const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3, x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
  const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;
  for(let j=i;j<i+3;j++){const h=f[j]*3;out[h]+=X;out[h+1]+=Y;out[h+2]+=Z}
 }
 for(let i=0;i<out.length;i+=3){
  const d=1/(hypot(out[i],out[i+1],out[i+2])||1);
  out[i]*=d;out[i+1]*=d;out[i+2]*=d
 }
 return out
}
function material(id){
 if(id<4)return 1;
 if(id<14)return id===10||id===12?3:2;
 if(id<24)return 4;
 if(id<27)return 5;
 if(id<36)return 6;
 if(id<39)return 5;
 if(id<47)return 7;
 if(id<51)return 4;
 return id===51?8:id===52?6:id===53?7:2
}
const base=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform sampler3D tex;
uniform vec2 size;
uniform vec3 camera;
uniform vec3 pulse;
uniform float span,split,section;
float noise3(vec3 p){return texture(tex,p/64.).r-.5;}
float bell(float x){return exp(-x*x);}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 orient(vec3 p){
 p.xz=rot(camera.x)*p.xz;
 p.yz=rot(camera.y)*p.yz;
 p.xy=rot(camera.z)*p.xy;
 return p;
}
`;
const vert=`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in float fat;
uniform vec3 delta;
uniform vec2 shift;
uniform int matid;
out vec3 local,norm,view;
out float mask;
void main(){
 vec3 p=point;
 float h=smoothstep(-30.,80.,-p.y);
 float amp=(1.-smoothstep(-46.,38.,p.y+.26*p.x));
 float atr=smoothstep(-14.,18.,p.y-.65*p.x)*(1.-smoothstep(20.,68.,p.y));
 float beat=amp*pulse.x-atr*pulse.y;
 float t=(.072*amp-.019)*pulse.x;
 p.xz-=vec2(12.,0.);
 p.xz=rot(t)*p.xz*(1.-beat*.069);
 p.xz+=vec2(12.,0.);
 p.y+=amp*3.1*pulse.x-atr*1.6*pulse.y;
 p.x-=amp*1.9*pulse.x;
 p.xy=rot(.021*pulse.x)*p.xy;
 if(matid==4||matid==5)p.xz+=.45*normal.xz*pulse.z;
 if(matid==8){
   p+=normal*(.36*noise3(point*.4)+.09*noise3(point*.93));
  }
  p+=delta*split;
 vec3 n=normal;n.xz=rot(t)*n.xz;
 mask=fat;local=point;norm=n;
 view=orient(p-vec3(3.,12.,-4.));
 gl_Position=vec4((view.xy+shift)*(2./span)*vec2(size.y/size.x,1.),-view.z/230.,1.);
}`;
const frag=`
in vec3 local,norm,view;
in float mask;
uniform int matid;
layout(location=0) out vec4 paint;
layout(location=1) out vec4 skin;
vec3 pat(vec3 q) {
 return vec3(noise3(q),noise3(q+16.),noise3(q+40.));
}
void main(){
 vec3 p=local,n=normalize(norm);
 if(view.z>section)discard;

 if(orient(n).z<0.)n=-n;
 vec3 w=pat(p*.095)+.37*pat(p*.34)+.09*pat(p*1.95);
 vec3 q=p+1.93*w;
 float coarse=noise3(q*.073)*.88+noise3(q*.26)*.51+noise3(q*.95)*.25;
 float medium=noise3(q*1.4)*.68+noise3(q*3.1)*.32;
 float fine=noise3(p*5.2);
 vec3 g=p+.54*w+.93*pat(p*.034);
 float fibre=g.y+g.x*.52+g.z*.64+7.5*sin(g.x*.049+g.z*.025+g.y*.028)+1.2*sin(g.x*.15-g.z*.04);
 float cord=sin(21.*fibre+.8*noise3(g*1.35));
 float micro=pow(sat(.47+noise3(vec3(g.x*.33,fibre*.95,g.z*.11))),5.);
 float seam=abs(noise3(q*.38)+.12*medium);
 float strands=noise3(vec3(p.x*.22,fibre*2.7,p.z*.24))+.48*noise3(vec3(p.x*.33,fibre*5.9,p.z*.24));
 float tissue=clamp(.42+coarse*.51+.156*medium+.211*strands+.074*fine+.21*micro+.024*cord,.0,1.);
 vec3 col=mix(vec3(.24,.014,.026),vec3(.88,.388,.297),tissue);
 float wet=.59, bump=.078;
 if(matid==3)col=mix(vec3(.24,.037,.06),vec3(.76,.352,.294),tissue);
 if(matid==1)col=mix(vec3(.61,.353,.222),vec3(1.,.876,.63),tissue);
 if(matid==4)col=mix(vec3(.33,.033,.048),vec3(.98,.54,.42),tissue+.13);
 if(matid==5)col=mix(vec3(.095,.064,.148),vec3(.61,.485,.585),tissue+.04);
 if(matid==6)col=mix(vec3(.32,.014,.019),vec3(.99,.33,.2),tissue+.115);
 if(matid==7)col=mix(vec3(.105,.066,.123),vec3(.40,.326,.409),tissue+.04);
 if(matid>3){bump=.072;wet=.78;}
 vec3 mott=pat(q*.46);
 float pad=mask+.165*mott.x+.21*coarse+.086*medium;
 if(matid==8||((matid==2||matid==3)&&mask>.06&&split<.95)) {
  float f=matid==8?sat(.68+coarse*.75+medium*.97+.17*fine):smoothstep(.34,1.08,pad)*.92*(1.-smoothstep(.06,.95,split));
  vec3 lipid=mix(vec3(.46,.131,.079),vec3(.976,.735,.49),sat(tissue+.17+.39*mott.y));
  col=mix(col,lipid,f);
  bump+=.33*f;
  n=normalize(n+f*.23*mott);
  wet-=.19*f;
 }
 if(matid<=3){
  float web=1.-smoothstep(.006,.036,seam);
  col+=vec3(.034,.031,.023)*web;
  wet+=.23;
 }
 if(matid==2||matid==3)col+=vec3(.08,.046,.039)*micro;
 if(matid==4||matid==5){
  col+=vec3(.045,.037,.016)*smoothstep(.41,.5,medium);
  col=mix(col,vec3(.63,.219,.172),(.05+.06*medium)*(1.-smoothstep(0.,.083,seam)));
 }
 vec3 jitter=.8*pat(q*.8)+pat(q*2.8)*.6+.5*pat(p*6.);
 n=normalize(n+bump*jitter+.085*w);
 vec3 V=orient(n);
 paint=vec4(col,wet);
 skin=vec4(V*.5+.5,float(matid)/10.);
}`;
const quad=`
out vec2 uv;
void main(){
 vec2 a=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 uv=a;gl_Position=vec4(a*2.-1.,0.,1.);
}`;
// Count oriented skin crossings in front of the plane. Only closed wall volumes
// participate in the cap pass. The valve leaflets remain open surfaces.
const segments=`
in vec3 view;
layout(location=0) out vec4 paint;
layout(location=1) out vec4 skin;
void main(){
 if(view.z<section)discard;
 paint=vec4(0.);skin=vec4(0.);
}
`;
const cut=`
uniform vec2 shift;
in vec2 uv;
layout(location=0) out vec4 paint;
layout(location=1) out vec4 skin;
void main(){
 vec3 p=vec3((uv-.5)*vec2(size.x/size.y,1.)*span-shift,section);
 p.xy=rot(-camera.z)*p.xy;
 p.yz=rot(-camera.y)*p.yz;
 p.xz=rot(-camera.x)*p.xz;
 float cells=noise3(p*.56)+.47*noise3(p*2.7)+.33*noise3(p*6.2);
 float fibre=noise3(vec3(p.x*.62,p.y*3.+4.*cells,p.z*.65));
 float q=cells*.38+.15*fibre+.52*noise3(p*.17);
 float light=1.+.26*p.y/100.;
 vec3 c=mix(vec3(.33,.041,.046),vec3(.817,.333,.24),sat(.52+q))*light;
 paint=vec4(c,.12);
 skin=vec4(.5,.5,1.,1.);
 gl_FragDepth=.5-section/460.;
}`;
const final=`
in vec2 uv;
uniform sampler2D diffuse,norms,depth;
uniform vec3 bg;
out vec4 color;
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float shine(vec3 n,vec3 l,float k){return pow(max(.0,dot(n,normalize(l+vec3(0,0,1)))),k);}
float scatter(vec3 n,vec3 l,float r){return max(0.,(dot(n,l)+r)/(1.+r));}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*size)/size.y;
 float seed=hash(gl_FragCoord.xy);
 float Z=texture(depth,uv).r;
 vec3 cf=bg+vec3(.093,.058,.054)*exp(-5.*dot(p-vec2(-.22,.16),p-vec2(-.22,.16)))+vec3(.015,.048,.073)*exp(-6.*dot(p+vec2(-.32,.19),p+vec2(-.32,.19)));
 if(Z<.99999){
  vec4 a=texture(diffuse,uv),ng=texture(norms,uv);
  vec3 n=normalize(ng.xyz*2.-1.);
  bool cutting=ng.a>.97;
  float drop=1.;
  if(cutting)Z=.5-section/460.;
  vec2 dir=rot(6.283*seed)*vec2(1.,0.);
  float ao=0.,shadow=0.;
  float px=span/size.y;
  for(int j=0;j<24;j++){
    float q=(float(j)+.5)/24.;
    float d=.18+q*q*18.;
    vec2 shift=dir*d;
    vec2 dc=uv+shift/(px*size);
    float z1=texture(depth,dc).r;

    float dz=(Z-z1)*460.;
    vec3 r=vec3(shift,dz);
    float len=length(r);
    ao+=max(dot(n,r)/len-.06,0.)/(1.+len*len*.008);
    dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  }
  ao=exp(-ao*.162);
  if(!cutting)for(int j=0;j<12;j++){
    float q=.04+(float(j)+seed)/12.;
    float d=.36+q*q*31.;
    vec2 l=vec2(-.83,.68)+vec2(.1,.11)*(seed-.5);
    float h=(Z-texture(depth,uv+l*d/(px*size)).r)*460.-d*.72;
    shadow+=smoothstep(.27,1.8,h)*(1.-smoothstep(4.,24.,h));
  }
  drop=exp(-shadow*.16);
  vec3 key=normalize(vec3(-.84,.68,.49)),fill=normalize(vec3(.83,.27,.25));
  vec3 rim=normalize(vec3(.61,.47,-.61));
  vec3 under=normalize(vec3(-.6,-.6,-.72));
  vec3 light=vec3(1.15,1.01,.935)*scatter(n,key,.26)*mix(vec3(.21,.068,.04),vec3(1.),drop)+vec3(.19,.155,.211)*scatter(n,fill,.32)+vec3(.087,.054,.078);
  light+=vec3(.55,.21,.122)*scatter(n,under,.38);
  light+=vec3(.66,.93,1.32)*scatter(n,rim,.23);
  vec3 c=a.rgb*light*pow(vec3(ao),vec3(.78,1.18,1.29));
  float spec=drop*(.064*shine(n,key,14.)+.21*shine(n,key,135.)+.77*shine(n,key,530.));
  vec3 top=normalize(vec3(.01,.95,.18));
  spec+=.17*shine(n,top,82.)+.55*shine(n,top,400.);
  spec+=.123*shine(n,fill,75.)+.35*shine(n,fill,390.);
  vec3 ref=vec3(spec)+vec3(.62,.85,1.)*(.44*shine(n,rim,48.)+.6*shine(n,rim,360.));
  ref+=vec3(.98,.46,.29)*.51*shine(n,under,37.);
  ref+=vec3(.19,.186,.166)*pow(1.-sat(n.z),4.);
  ref+=vec3(.13,.236,.387)*pow(1.-sat(n.z),2.)*sat(n.x+n.y*.5);
  cf=c+ref*ao*a.a;
  if(cutting)cf=a.rgb*vec3(1.,.95,.91);
  cf+=vec3(.03,.008,.0)*bell((n.y-.11)*3.);
  cf=cf*(1.09-.09*cf);
 }
 cf+=(seed-.5)*.014;
 color=vec4(cf,1.);
}
`;
function displace(id,m){
 if(id===9)return [-53,-39,18];
 if(id===11)return [51,-26,-4];
 if(id===10)return [-74,13,-12];
 if(id===12)return [35,21,-69];
 if(id===13||id<9)return [0,0,0];
 if(id===37||id===38)return [-74,29,-24];
 if(id<=23)return [-9,48,-10];
 if(id<=26)return [26,44,28];
 if(m===6||m===7||m===8)return [10,-12,112];
 return [7,15,-58]
}
async function branches(data){
 const bytes=Uint8Array.from(atob(data.trim()),v=>v.charCodeAt(0));
 const src=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
 const r=new DataView(await new Response(src).arrayBuffer());
 const pair=[52,53].map(id=>({id,p:[],f:[]}));
 const norm=v=>{const d=hypot(...v)||1;return v.map(x=>x/d)};
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 let i=0;
 while(i<r.byteLength){
  const n=r.getUint8(i++),flag=r.getUint8(i++),R=(flag&127)/100;
  const {p,f}=pair[flag>>7];
  const pts=[],v=[0,0,0];
  for(let j=0;j<n;j++){
   for(let h=0;h<3;h++){v[h]+=r.getInt16(i,true)/16;i+=2}
   pts.push(v.slice())
  }
  let axis=[.124,.921,.37];
  const count=R>.4?9:6;
  for(let j=0;j<n;j++){
   const lo=pts[max(0,j-1)],hi=pts[min(j+1,n-1)],tangent=norm(lo.map((v,k)=>hi[k]-v));
   const b=norm(cross(tangent,axis));axis=norm(cross(b,tangent));
   const start=p.length/3,rr=R*(1.-.974*Math.pow(j/(n-1),1.25));
   for(let h=0;h<count;h++){
    const a=2*PI*h/count;
    for(let k=0;k<3;k++)p.push(pts[j][k]+rr*(axis[k]*cos(a)+b[k]*sin(a)));
    if(j){
     const x=start+h,y=start+(h+1)%count;
     f.push(x-count,y-count,x,x,y-count,y)
    }
   }
  }
 }
 for(const v of pair){v.a=new Float32Array(v.p.length/3);v.p=new Float32Array(v.p);v.f=new Uint32Array(v.f)}
 return pair
}
async function make(canvas,data,quality=1){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 2');
 function prog(v,f) {
  const pid=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,base+src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(pid,shader);
  }
  gl.linkProgram(pid);if(!gl.getProgramParameter(pid,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pid));
  gl.useProgram(pid);
  const u={};
  for(const x of ['camera','span','pulse','size','matid','delta','shift','split','bg','section'])u[x]=gl.getUniformLocation(pid,x);
  ['tex','diffuse','norms','depth'].forEach((x,i)=>gl.uniform1i(gl.getUniformLocation(pid,x),i));
  return {pid,u}
 }
 const first=prog(vert,frag),last=prog(quad,final),count=prog(vert,segments),cap=prog(quad,cut);
 const random=rng(5932);
 gl.activeTexture(gl.TEXTURE0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,tex);
 gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from({length:64**3},()=>random()*256));
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const fb=gl.createFramebuffer();let W,H,attachments=[];
 function resize(w,h){
  if(w===W&&h===H)return;
  W=w;H=h;canvas.width=w;canvas.height=h;
  gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  attachments.forEach(v=>gl.deleteTexture(v));attachments=[];
  for(let i=1;i<=3;i++){
   const t=gl.createTexture();attachments.push(t);gl.activeTexture(gl.TEXTURE0+i);
   gl.bindTexture(gl.TEXTURE_2D,t);
   gl.texStorage2D(gl.TEXTURE_2D,1,i===3?gl.DEPTH24_STENCIL8:gl.RGBA8,W,H);
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,i===3?gl.DEPTH_STENCIL_ATTACHMENT:gl.COLOR_ATTACHMENT0+i-1,gl.TEXTURE_2D,t,0)
  }
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete framebuffer');
 }
 resize(canvas.width,canvas.height);
 const [model,twigs]=data.split("!");const meshes=await decode(model);
 const objects=[];
 function add(mesh,smooth=quality){
  for(let j=0;j<smooth;j++)mesh=refine(mesh);
  const {p,f,a,id}=mesh,m=material(id);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  [p,normals(p,f),a].forEach((arr,i)=>{
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);
   gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(i);
  });
  const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,f,gl.STATIC_DRAW);
  objects.push({id,m,vao,count:f.length,delta:displace(id,m)});
 }
 for(const v of meshes)add(v);if(twigs)for(const v of await branches(twigs))add(v,0);
 function draw({yaw=.45,pitch=-.11,roll=-.315,span=196,t=0,split=0,section=220,shift=[0,0],bg=[.025,.022,.031],solo=0,bpm=72}={}){
  const ph=(t*bpm/60)%1;
  const pulse=[s(.04,.31,ph)*(1-s(.33,.72,ph)),sin(2*PI*ph+.4),s(.22,.4,ph)*(1-s(.4,.69,ph))];
  function use(shader){
   gl.useProgram(shader.pid);const u=shader.u;
   gl.uniform2f(u.size,W,H);gl.uniform1f(u.span,span);gl.uniform3f(u.camera,yaw,pitch,roll);
   gl.uniform1f(u.section,section);gl.uniform2fv(u.shift,shift);gl.uniform1f(u.split,split);
   gl.uniform3fv(u.pulse,pulse);gl.uniform3fv(u.bg,bg);
   return u
  }
  const u=use(first);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  if(section<110&&solo!==1&&solo!==3){
   gl.enable(gl.STENCIL_TEST);gl.disable(gl.DEPTH_TEST);
   gl.colorMask(false,false,false,false);
   gl.stencilFunc(gl.ALWAYS,0,255);
   gl.stencilOpSeparate(gl.FRONT,gl.KEEP,gl.KEEP,gl.INCR_WRAP);
   gl.stencilOpSeparate(gl.BACK,gl.KEEP,gl.KEEP,gl.DECR_WRAP);
   const v=use(count);
   for(const ob of objects){
    if(![9,10,11,13].includes(ob.id)||(solo>=10&&ob.id!==solo-10))continue;
    gl.uniform1i(v.matid,ob.m);gl.uniform3fv(v.delta,ob.delta);gl.bindVertexArray(ob.vao);gl.drawElements(gl.TRIANGLES,ob.count,gl.UNSIGNED_INT,0)
   }
   gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);
   gl.stencilFunc(gl.NOTEQUAL,0,255);
   gl.colorMask(true,true,true,true);gl.enable(gl.DEPTH_TEST);
   use(cap);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.disable(gl.STENCIL_TEST);
   use(first);
  }
  for(const ob of objects){
   if(solo===1&&(ob.id<14||ob.id===51)||solo===2&&ob.id>13||solo===3&&ob.id>8||solo===4&&(ob.m===6||ob.m===7||ob.m===8))continue;
   if(solo>=10&&ob.id!==solo-10)continue;
   gl.uniform1i(u.matid,ob.m);gl.uniform3fv(u.delta,ob.delta);gl.bindVertexArray(ob.vao);gl.drawElements(gl.TRIANGLES,ob.count,gl.UNSIGNED_INT,0)
  }
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  use(last);gl.drawArrays(gl.TRIANGLES,0,3);
  return canvas
 }
 return {draw,resize,gl}
}
return {make};
})();
