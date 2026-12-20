// The cloth is sampled directly from null rays. Its texture is a choice of ink.
function MakeVeil(L){
const {W,H,gl}=L;
const vert=`#version 300 es
precision highp float;
precision highp int;
uniform float time, px, aspect, a[9];
uniform highp sampler2D origins;
uniform highp sampler2D tracks;
out vec3 flux;
uniform float target[32];
${CommonGLSL}
${SheetSample}
vec4 readTrack(vec2 s){
    vec2 k=s*vec2(textureSize(tracks,0)-1);
    ivec2 ij=min(ivec2(floor(k)),textureSize(tracks,0)-2);
    vec2 f=k-vec2(ij);
    vec4 lo=mix(texelFetch(tracks,ij,0),texelFetch(tracks,ij+ivec2(1,0),0),f.x);
    vec4 hi=mix(texelFetch(tracks,ij+ivec2(0,1),0),texelFetch(tracks,ij+ivec2(1,1),0),f.x);
    return mix(lo,hi,f.y);
}
void main() {
    uint id=uint(gl_VertexID);
    uint i=ih(id*13u+47u);
    float t=time-8.;
    vec4 r=vec4(rnd(i),rnd(i+1u),rnd(i+2u),rnd(i+3u));
    vec4 h=vec4(rnd(i+5u),rnd(i+7u),rnd(i+9u),rnd(i+11u));
    vec4 k=vec4(rnd(i+12u),rnd(i+13u),rnd(i+15u),rnd(i+17u));
    // A field sample retains its left/right half, colour family and depth
    // while moving continuously from its parent star to the moving surface.
    uint star=(r.x>.5?2048u:0u)+(id&1u)*1024u+uint(1024.*r.y);
    vec4 P=texelFetch(origins,ivec2(int(star&255u),int(star>>8u)),0);
    float seed=rnd(star*31u+129u);
    vec2 root=vec2(a[1],a[2]),aim=vec2(a[3],a[4]);
    float flight=a[5],align=a[6],end=a[7];
    float spread=smoothstep(12.+seed*.62,15.48+seed*.42,t);
    float open=smoothstep(12.+seed*.78,12.97+seed*.51,t);
    float side=sign(P.z);
    float u=abs(2.*r.x-1.);
    float v=abs(P.z);
    float fibre=step(.73,seed);
    v=mix(v,(floor(v*63.)+.21+.028*(h.x-.5))/63.,fibre*smoothstep(.52,.98,align));
    float edge=step(.963,seed)*smoothstep(.64,.99,align);
    v=mix(v,rnd(star+31u)>.33?.0001:.9998,edge);
    float ang=side*PI*v;
    // A tilted projection of an equatorial family of Kerr rays at equal
    // rain time. The later bank and twist are choreographed for the transition.
    float gidx=.5+.5*side*v;
    vec4 g=readTrack(vec2(u,gidx));
    float z=g.y*1.08;
    float depth=z/.82;
    float outer=readTrack(vec2(u,.5)).x;
    float vertical=mix(g.x-outer-.54*u,g.x,flight);
    float view=1.04-.74*smoothstep(13.78,17.13,t)+1.27*flight;
    float perspective=1./max(.24,1.+flight*(.32-1.11*u));
    float X=1.97*cos(view)*u+1.53*sin(view)*z;
    float Y=(.489+.48*flight)*vertical;
    float bank=.067*(1.-a[8])-.36*flight+.29*flight*flight;
    bank+=a[0]*(.37*flight*sin(u*3.1-.53*(time-27.))-.135*u*u*align)/.84;
    vec2 cone=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*vec2(X,Y)*perspective;
    // Each ray grows from its actual source position. The lagging ends
    // converge on a single tracked star while the leading ends stretch away.
    vec2 delta=P.xy-root;
    float turn=(.13+.23*u)*spread*(1.-align);
    delta=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*delta;
    // The compressed belt unfurls before the filaments are fully exposed.
    delta.y+=spread*(.254*cos(ang)*length(delta)+.031*sin(ang*3.1)*delta.x);
    float travel=(.79+.49*seed)*u*2.08;
    vec2 starPath=delta*mix(1.,travel,spread);
    vec2 xy=aim+mix(starPath,cone,align);
    float tuft=wave(vec3(3.7*u-.41*t,2.1*cos(ang),2.1*sin(ang)+.24*t));
    float thread=wave(vec3(9.*u-.91*t,3.8*ang,tuft+.17*t));
    float drift=wave(vec3(.4*t-7.*u,5.*sin(ang),4.46*cos(ang)));
    float mist=step(.85,h.x)*(1.-edge);
    float soft=(.5+3.1*depth*depth)*(.4+.7*h.y)+mist*3.8*pow(k.z,2.);
    float fac=.001+mist*(.0045+.047*pow(h.y,3.));
    xy+=(k.xy-.5)*fac*(1.-edge)*spread;
    float wavelet=u-.463*(t-12.35)-.052*pow(max(0.,min(t,21.)-18.3),2.);
    float beat=sin(PI*wavelet);
    float front=bell(beat*26.);
    float halo=bell(beat*5.);
    float signal=.15+.85*pow(.5+.5*cos(31.*ang+1.94*tuft+.76*thread),4.);
    float line=bell(8.*sin(13.*ang+3.4*tuft+.3*thread));
    float strobe=bell(7.*sin(7.*ang+3.4*drift+.25*t));
    float body=(.21+1.3*pow(.5+.5*sat(tuft),2.)+.54*thread);
    float wind=sat(.3+.59*tuft+.35*drift);
    float glint=pow(k.w,27.);
    float ink=.23+.31*signal+.93*line+.42*strobe+.54*fibre;
    float veil=bell(sin(5.2*ang+4.9*tuft+.53*drift+.4*t)*10.);
    float hair=bell(sin(6.6*ang+5.4*drift+.71*thread-.32*t)*17.);
    float strength=ink*body*(.097+1.34*wind+.31*fibre+1.62*veil+1.31*hair)*(.76+1.94*halo+11.1*front);
    strength=mix(strength,.31+.116*halo+2.97*front,edge);
    strength*=.19+pow(h.w,4.)*2.8+glint*3.7*(1.+cos(2.74*t+17.*h.x));
    float weight=(.12+.88*u)*(1.+.45*depth);
    float reveal=smoothstep(.04,.44,u);
    float gone=1.-.86*end;
    float limits=1.-smoothstep(.82,1.,u);
    float first=(.0023+.21*spread)*P.w*(.51+2.7*pow(h.w,4.))*(.21+1.46*bell((u-.59)*6.));
    float spun=.204*strength*weight*mix(.49,1.,reveal)*mix(1.,1.4*perspective,flight);
    float alpha=mix(first,spun,align)*limits*open*gone*mix(1.,.51,mist*spread);
    float tint=smoothstep(-.55,.61,cos(ang)+.35*drift-.22*tuft);
    vec3 cyan=mix(vec3(.033,.13,.42),vec3(.053,.62,1.),sat(.43+.61*thread+.47*tuft));
    vec3 warm=mix(vec3(1.,.106,.013),vec3(1.,.524,.139),sat(.42+.64*tuft+.37*thread));
    vec3 color=mix(cyan,warm,tint);
    color=mix(color,vec3(1.,.94,.85),sat(.68*glint+.22*edge+.37*front));
    vec3 starlight=mix(vec3(.28,.47,1.),vec3(.87,.86,1.),seed*seed);
    color=mix(starlight,color,smoothstep(12.96,16.28,t));
    float diam=(1.61+soft*spread+.74*glint)*px/810.;
    float fs=max(1.53,diam);
    vec3 energy=color*alpha*pow(px/540.,2.)*pow(2.32/fs,2.);
    if(time>28.70){
        float size;
        vec3 light;
        vec3 outPoint=sheetSample(time-28.,target,light,size);
        // Unroll each side of the cone onto its matching sheet. The bright
        // front moves outwards as the first ripples survive in the dark.
        float blend=smoothstep(28.70+1.46*u+.38*seed,33.75+.56*u+.38*seed,time);
        float swell=sin(PI*blend);
        vec3 from=vec3(xy/perspective,1./perspective);
        vec3 world=mix(from,outPoint,blend);
        world.y+=swell*(.052*sin(6.7*world.x+2.42*ang-1.72*time)+.044*tuft);
        world.z+=swell*(.13*thread+.08*cos(ang*3.+1.9*time));
        xy=world.xy/max(.17,world.z);
        float tide=bell((time-30.86-.35*seed)/.94);
        energy=mix(energy,light,blend)*(1.-.88*tide);
        fs=mix(fs,size,blend);
    }
    flux=energy/3.;
    gl_Position=vec4(2.*xy/vec2(aspect,1.),0.,1.);
    gl_PointSize=fs;
}
`;
const frag=`#version 300 es
precision highp float;
in vec3 flux;
out vec4 outColor;
void main(){
    vec2 d=gl_PointCoord*2.-1.;
    float r=dot(d,d);
    outColor=vec4(max(vec3(0.),flux)*(exp(-3.3*r)*(1.-smoothstep(.64,1.,r))),0.);
}
`;
function compile(kind,source){
    const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
}
const p=gl.createProgram();
gl.attachShader(p,compile(gl.VERTEX_SHADER,vert));
gl.attachShader(p,compile(gl.FRAGMENT_SHADER,frag));
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
const vao=gl.createVertexArray(), fb=gl.createFramebuffer(), tex=gl.createTexture();
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D,tex);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Missing particle buffer');
const uniform=n=>gl.getUniformLocation(p,n), T=uniform('time'),A=uniform('a');
gl.useProgram(p);
gl.uniform1f(uniform('aspect'),W/H);gl.uniform1f(uniform('px'),H);
const F=uniform('target');
let loaded=false;
const tracks=gl.createTexture();
gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tracks);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,Rain.steps+1,Rain.angles+1,0,gl.RGBA,gl.FLOAT,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.uniform1i(uniform('tracks'),2);
let positions;
const origins=gl.createTexture();
gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,origins);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,256,16,0,gl.RGBA,gl.FLOAT,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.uniform1i(uniform('origins'),3);
return (t,optics)=>{
    if(!positions)positions=Starlight.make(L);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(p);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    // Short shutter in linear light while the viewpoint swings into the cone.
    for(const delta of [-.0055,0,.0055]){
        const ti=t+delta;
        const {coords,uniforms:a}=positions(ti,optics);
        gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,origins);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,16,gl.RGBA,gl.FLOAT,coords);
        if(!delta){optics[32]=a[3];optics[33]=a[4];}
        gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tracks);
        if(!loaded){
            gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,Rain.steps+1,Rain.angles+1,gl.RGBA,gl.FLOAT,Rain.trace());
            loaded=true;
        }
        gl.uniform1f(T,ti);gl.uniform1fv(A,new Float32Array(a));
        gl.uniform1fv(F,new Float32Array(PulseClock.map(ti-28)));
        gl.drawArrays(gl.POINTS,0,2097152);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
};
}
