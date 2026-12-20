// SOMA · The flow shot. A curved lumen and a travelling volume of biconcave discs.
// Each cell moves through a spatial lane, bends and tumbles around its own axes.
globalThis.SomaFlow=(()=>{
const base=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform sampler3D field;
uniform vec2 size;
uniform float time;
float noise3(vec3 p){return texture(field,p/64.).r-.5;}
float sat(float x){return clamp(x,0.,1.);}
float blob(float t){return exp(-t*t);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 bend(float z){
 return vec2(3.1*sin(.18*z+.55*time)-1.2*sin(.55*time),2.6*cos(.19*z+.32*time)-1.3*cos(.32*time))*smoothstep(0.,13.,z);
}
`;
const vert=`
layout(location=0) in vec2 uv;
layout(location=1) in vec4 params;
layout(location=2) in vec4 v;
uniform int mode;
uniform float zoom;
out vec3 local,eye,normal;
flat out int kind;
out float tone;
void main(){
 float a=uv.x*6.2831853;
 float c=cos(a),s=sin(a);
 vec3 p;
 kind=mode;
 if(mode==0){
   float z=uv.y*46.-1.;
   vec3 surf=vec3(c*4.,s*4.,z+time*3.1);
   local=surf;
   float R=4.25+.23*sin(.86*surf.z+1.3*s)+.14*sin(a*5.+surf.z*.92)+.14*noise3(surf*1.1)+.14*noise3(surf*2.35);
   R+=.14*sin(time*7.54-z*.61);
   vec2 norm=vec2(c,s);
   normal=vec3(-norm,0.);
   p=vec3(norm*R+bend(z),z);
   tone=.5;
 }else{
   float tau=7.53982*time;
   float z=mod(params.z-3.07*time+.105*sin(tau)+40.,40.)-1.6;
   float angle=params.y+v.x*.34*time+.32*sin(z*.28+.64*time);
   vec2 pos=rot(angle)*vec2(params.x+.43*(1.-smoothstep(1.,4.,z))*float(params.x<1.6),0.)+bend(z);
   float b=3.14159265*uv.y;
   float r=sin(b),h=cos(b);
   float rr=r*r;
   float curve=.116+.838*rr-.463*rr*rr;
   float y=h*curve;
   float dr=-r*curve+2.*h*h*r*(.838-.926*rr);
   vec3 q=vec3(c*r,s*r,y);
   vec3 n=normalize(vec3(-c*dr,-s*dr,h));
   local=q;
   float omega=.55*sin(time*1.52+v.y);
   q.z+=.105*q.x*q.x*omega+.08*q.y*q.x;
   n.xy-=n.z*vec2(.21*q.x*omega+.08*q.y,.08*q.x);
   float pitch=v.y+v.z*time+.33*sin(tau*.23+v.w);
   float yaw=v.w+sin(v.y+.8*time)*.48;
   float spin=v.x*2.+time*.27;
   q.yz=rot(pitch)*q.yz;
   q.xz=rot(yaw)*q.xz;
   q.xy=rot(spin)*q.xy;
   n.yz=rot(pitch)*n.yz;n.xz=rot(yaw)*n.xz;n.xy=rot(spin)*n.xy;
   normal=n;
   p=vec3(pos,z)+params.w*q;
   tone=v.x;
 }
 p.xy=rot(.21*sin(.65*time))*p.xy;
 normal.xy=rot(.21*sin(.65*time))*normal.xy;
 eye=p;
 gl_Position=vec4(1.59*zoom*p.xy*vec2(size.y/size.x,1.),p.z*1.002-.16,p.z);
}`;
const frag=`
in vec3 local,eye,normal;
flat in int kind;
in float tone;
out vec4 color;
void main(){
 vec3 V=-normalize(eye);
 float z=eye.z;
 float d=length(eye.xy-bend(z));
 vec3 n=normalize(normal);
 float fine=noise3(local*42.);
 vec3 L=normalize(vec3(-2.2,3.8,5.5)-eye);
 vec3 hot=normalize(vec3(.58,.42,1.));
 vec3 c;
 if(kind==0){
  n=normalize(cross(dFdx(eye),dFdy(eye)));
  if(dot(n,normal)<0.)n=-n;
  vec3 q=local*vec3(3.1,3.1,1.37);
  q.z+=.32*noise3(local);
  float tissue=noise3(q)+.57*noise3(2.4*q)+.25*noise3(q*4.4);
  float edge=smoothstep(.04,.33,abs(tissue));
  n=normalize(n+.21*vec3(noise3(q),noise3(q+16.),noise3(q+21.)));
  float dif=sat(dot(n,L))*.93+.27*sat(dot(n,hot));
  c=vec3(.39,.052,.041)*(.51+.74*dif)*(.97+.41*tissue+.11*edge);
  c+=vec3(.95,.31,.16)*pow(sat(dot(normalize(V+L),n)),46.)*.55;
  c+=vec3(.51,.043,.012)*blob((z-12.)/5.);
 }else{
  n=normalize(n+.051*vec3(fine,noise3(local*64.+3.),noise3(local*31.-8.)));
  float back=pow(sat(1.-abs(dot(n,V))),2.1);
  float diff=.14+.74*sat(.5+.5*dot(n,L))+.12*sat(dot(n,-hot));
  float rim=pow(sat(dot(n,hot)),2.);
  float flecks=noise3(local*19.)*.082+fine*.069+.069*noise3(local*4.);
  vec3 red=vec3(.78,.069,.032)+vec3(.116,.018,.01)*tone;
  c=red*(diff+flecks);
  c+=vec3(.36,.044,.013)*rim+vec3(.31,.061,.018)*back;
  c+=vec3(.85,.51,.37)*(.45*pow(sat(dot(normalize(V+L),n)),52.)+.43*pow(sat(dot(normalize(V+hot),n)),21.));
  c+=vec3(1.,.32,.059)*pow(sat(dot(normalize(V+hot),n)),5.)*.26;
  c*=1.-.33*smoothstep(2.35,4.,d);
 }
 float mist=1.-exp(-.095*max(z-7.,0.));
 c=mix(c,vec3(.72,.15,.047),mist);
 c*=.14+.86*smoothstep(.18,3.4,z);
 c+=vec3(.73,.34,.15)*smoothstep(10.,32.,z);
 color=vec4(c,sat(z/32.));
}`;
const quad=`
out vec2 uv;
void main(){ vec2 a=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.); uv=a;gl_Position=vec4(a*2.-1.,0.,1.); }`;
const lens=`
in vec2 uv;
uniform sampler2D plate;
out vec4 color;
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
void main(){
 float j=hash(gl_FragCoord.xy);
 vec4 a=texture(plate,uv);
 float focus=5.8+1.85*cos(time*1.6);
 float blur=clamp(abs(1./focus-1./max(.01,a.a*32.))*.042,.00022,.022);
 vec3 c=a.rgb;
 vec2 dir=rot(6.283*j)*vec2(.0,1.);
 for(int i=1;i<=21;i++){
  vec2 stepv=dir*sqrt(float(i)/21.)*vec2(size.y/size.x,1.);
  c+=texture(plate,uv+stepv*blur).rgb;
  dir=rot(2.4)*dir;
 }
 c/=22.;
 vec2 center=uv-.5;
 c*=1.08-.93*dot(center,center);
 c+=(j-.5)*.021;
 color=vec4(c,1.);
}`;
function make(width,height,c=document.createElement('canvas')){
 c.width=width;c.height=height;
 const gl=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 gl.viewport(0,0,width,height);
 let seed=552174;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function program(vs,fs){
  const pid=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(kind);gl.shaderSource(shader,base+src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(pid,shader);
  }
  gl.linkProgram(pid);if(!gl.getProgramParameter(pid,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pid));
  gl.useProgram(pid);
  const u={};for(const name of ['mode','zoom','time','size','field','plate'])u[name]=gl.getUniformLocation(pid,name);
  gl.uniform2f(u.size,width,height);gl.uniform1i(u.field,0);gl.uniform1i(u.plate,1);
  return t=>{gl.useProgram(pid);gl.uniform1f(u.time,t);return u}
 }
 const first=program(vert,frag),last=program(quad,lens);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,gl.createTexture());
 gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from({length:64**3},()=>rand()*256));
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.activeTexture(gl.TEXTURE1);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,width,height);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 function grid(w,h,instances){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const p=[],f=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const k=i+j*(w+1);p.push(i/w,j/h);if(i&&j)f.push(k-w-2,k-w-1,k,k-w-2,k,k-1)
  }
  for(const [i,d] of [p,instances].entries()){
   if(!d)continue;
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
   for(let a=i;a<=2*i;a++){
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i?4:2,gl.FLOAT,false,i?32:8,16*(a-i));gl.vertexAttribDivisor(a,i)
   }
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(f),gl.STATIC_DRAW);
  return ()=>{gl.bindVertexArray(vao);gl.drawElementsInstanced(gl.TRIANGLES,f.length,gl.UNSIGNED_INT,0,instances?instances.length/8:1)}
 }
 const pts=[];
 for(let i=0;i<20;i++){
  const a=rand()*6.28;
  for(let j=0;j<7;j++){
   const rr=j===0?.83+rand()*.32:2.5+.62*rand();
   pts.push(rr,a+j*1.0472,i*2+.18*rand(),.56+rand()*.32,rand()*2-1,rand()*6.28,rand()*1.8-.9,rand()*6.28)
  }
 }
 const wall=grid(248,376),cells=grid(40,26,pts);
 return (t,zoom=1)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.enable(gl.DEPTH_TEST);
  gl.clearColor(.92,.44,.17,1.);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  const u=first(t);gl.uniform1f(u.zoom,zoom);gl.uniform1i(u.mode,0);wall();gl.uniform1i(u.mode,1);cells();
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);last(t);
  gl.drawArrays(gl.TRIANGLES,0,3);
  return c
 }
}
return {make};
})();
