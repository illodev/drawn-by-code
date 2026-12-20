// Shared ray and field functions. The projection uses homogeneous coordinates.
const CommonGLSL=`const float PI=3.14159265359, TAU=6.28318530718;
uint ih(uint n){n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;return n;}
float rnd(uint n){return float(ih(n)>>8)*(1./16777216.);}
mat2 turn(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
float bell(float x){return exp(-x*x);}
float sat(float x){return clamp(x,0.,1.);}
float spow(float x,float h){return pow(max(x,0.),h);}
vec2 orbit(float x){return vec2(cos(x),sin(x));}
// Band-limited ripples in the shared domain. All wavelengths are present on both sheets.
float wave(vec3 q){
    float k=0.,weight=.47;
    for(int i=0;i<5;i++){
        q=vec3( .36*q.x-.80*q.y+.48*q.z, .8*q.x+.52*q.y+.30*q.z, -.48*q.x+.30*q.y+.82*q.z);
        vec3 p=sin(q.yzx+cos(q.xyz*.92));
        k+=weight*dot(p,vec3(.77,.42,.55));
        q=q*2.08+4.8+.30*p.zxy;
        weight*=.485;
    }
    return k;
}
`;
const SheetSample=`vec3 sheetSample(float time, float a[32], out vec3 light, out float diameter){
    uint id=uint(gl_VertexID);
    float family=(id&1u)==0u?1.:-1.;
    float side=family;
    bool link=id>=2097152u;
    uint i=time>7.?ih((id>>1)*23u+371u):ih(id*13u+47u);
    float t=time, zt=t-16.;
    vec4 r=vec4(rnd(i),rnd(i+1u),rnd(i+2u),rnd(i+3u));
    vec4 h=vec4(rnd(i+5u),rnd(i+7u),rnd(i+9u),rnd(i+11u));
    vec4 k=vec4(rnd(i+12u),rnd(i+13u),rnd(i+15u),rnd(i+17u));
    float thread=step(.772,r.z);
    float u=2.*r.x-1., v=2.*r.y-1.;
    float row=floor((v+1.)*39.);
    v=mix(v,(row+.48+.015*(h.x-.5))/39.-1.,thread);
    float fold=a[12], slide=a[13], emerge=a[14];
    float sum=a[15], focus=a[16], flare=a[17], orbitTurn=a[18];
    float transit=a[19], screen=a[20], passage=a[21], lens=a[22], budget=a[23];
    // Sheet coordinates in the distant views. Narrow caustics are density peaks in projection.
    float bridge=2.*r.x-1.;
    float arch=1.-bridge*bridge;
    if(link){
        side=bridge;
        v=.46*v+.32*family+.19*sin(zt*.53+family);
        float sweep=sin(zt*.84+v*.45+1.6*family);
        u=.269*sweep+.101*v+.094*bridge*family;
        u+=arch*(.163*family+.045*sin(3.*v+3.1*bridge-.67*t));
    }
    float x=2.31*u+.22*sin(.24*t+v*1.9);
    float z=1.27*v+.33*sin(1.7*x-.43*t+.8*v)+side*.11;
    float ph=.95*x+.6*z+.53*t;
    float tongue=.25*sin(2.7*x-1.6*v+1.6*sin(.4*t))+.34*cos(3.3*v+ph);
    float crease=wave(vec3(x*2.15,v*2.4+.22*side,t*.24));
    float w=wave(vec3(x*3.4-.31*t+1.16*crease,v*2.9,t*.37+.5*side));
    float pulse=sin(sum-2.67*x+v*.78+.43*crease);
    float mark=bell((x-.93*sin(1.67*t+1.6*v)-.19*side)*3.65);
    float open=mix(.0,.218,emerge);
    float y=side*open+.092*sin(2.61*x+2.42*v+.52*t)+.079*sin(x*2.3-3.1*v+.37*t+2.17*tongue);
    y+=.132*crease+.049*w+.035*pulse+.035*sin(8.7*v+2.*x-.65*t);
    y+=side*(.06*cos(2.9*x+.31*t)-.137*mark*emerge);
    vec3 sheet=vec3(x+.128*crease+.078*w,y,z);
    sheet.yz=turn(.154*sin(.57*t)+.13*cos(3.5*x+zt*.31))*sheet.yz;
    sheet.xy=turn(.126*sin(.57*t+.113)+.038*side)*sheet.xy;
    // Hidden coordinate. A pair of skew circles on S^3, each widened into a
    // continuous sheaf of fibres. A rotating 4-frame lets them exchange depth.
    float angle=PI*u+zt*.36+.06*sin(4.*v+zt);
    float stream=sin(3.*angle-1.41*t+2.*v);
    float shear=wave(vec3(2.37*cos(angle)+v*.52,2.37*sin(angle)+.28*t,1.76*v-.26*zt));
    float trail=wave(vec3(2.*cos(angle)+4.*shear,3.8*sin(angle)-v,3.98*v+t*.28));
    float swap=transit*smoothstep(.56,.82,h.z);
    float tr=smoothstep(.05,.94,swap+.08*shear*transit);
    float s=side*cos(PI*tr);
    if(link){
        s=bridge;
        angle+=arch*.31*cos(3.21*v+zt*.77);
    }
    float eta=.7854+.34*s+.204*v+.17*shear+.046*trail;
    float aa=angle+.13*shear+.09*stream+.14*v;
    float bb=angle+1.328*s+1.07*v+.25*sin(2.*angle+.46*t)+.26*shear+.13*trail;
    vec4 q=vec4(cos(eta)*orbit(aa),sin(eta)*orbit(bb));
    q.xw=turn(.57+orbitTurn)*q.xw;
    q.yz=turn(.91-.65*orbitTurn)*q.yz;
    q.zw=turn(.51*sin(zt*.87)+.46)*q.zw;
    q.xy=turn(-.15+.18*zt)*q.xy;
    vec3 knot=q.xyz*(.465/(1.14-.78*q.w));
    knot.xz=turn(.55*sin(.55*zt)+.76)*knot.xz;
    knot.yz=turn(-.84+.4*cos(zt*.73))*knot.yz;
    knot.xy *= vec2(1.48,.93);
    vec3 pos=mix(sheet,knot,fold);
    // Very fine structure, a mist and a handful of larger out-of-focus grains.
    float mist=step(.81,h.w);
    float thickness=(.0013+.0042*abs(w)+mist*(.06+.21*k.z*k.z))*(1.-.8*thread);
    if(link){
        float band=sin(8.*v+.4*zt+1.27*s);
        pos+=arch*vec3(.09*band,.084*sin(4.5*s+v*3.+t*.73),.16*band);
    }
    pos+=(k.xyz-.5)*thickness;
    pos.xy=turn(.043*sin(time*.89)+.17*fold*sin(1.12*zt))*pos.xy;
    pos*=screen;
    vec2 shift=vec2(.064*sin(.62*zt),.046*cos(.37*zt))*emerge;
    float depth=max(.46,2.97-pos.z);
    float mag=2.97/depth;
    vec2 xy=pos.xy*mag+shift;
    float core=1.-emerge;
    xy=xy*lens+core*(vec2(a[1],a[2]) + vec2(0.,a[0]*.217));
    float fog=abs(pos.z-focus)*mag;
    float soft=(1.9+fold*1.95)*fog*fog;
    float rare=spow(h.y,44.);
    float blur=min(17.,soft*(.58+2.*rare)+mist*2.*k.z);
    float radius=(.97+1.3*rare+.69*mist)*min(1.8,mag);
    float diam=(1.6*radius+blur)*px/864.;
    float fs=max(1.57,diam);
    float outOfPlane=1.-smoothstep(1.38,2.6,abs(pos.z));
    float sparkle=spow(k.w,17.);
    float ink=.24+.71*thread+.63*spow(cos(row*2.33),8.);
    float twink=.51+.49*sin(2.7*t+204.*h.z+8.*sin(t*.66+7.*k.x));
    float silken=.15+.85*spow(.5+.5*cos(24.*v+2.98*crease+.94*zt),2.);
    float wick=bell((sin(3.14*angle+v*2.4-zt*1.92)+.14*trail)*6.8);
    float birth=bell((sin(11.*v+2.4*x+1.76*zt)+.19*crease)*5.);
    float focusLine=mix(birth,wick,fold);
    float signal=mix(.31+.69*spow(.5+.5*pulse,2.),.25+1.21*spow(.5+.5*sin(2.*angle+.3*v-sum),4.),fold);
    signal+=focusLine*(.37+flare*1.7);
    float close=(1.-smoothstep(.76,1.,abs(u)))*(1.-smoothstep(.79,1.,abs(v)));
    float atten=mix(1.-smoothstep(.72,1.,abs(u)),1.,smoothstep(.81,.999,fold))*(1.-smoothstep(.83,1.,abs(v)));
    float lum=(.24+2.65*spow(r.w,5.))*(.44+silken)*ink*(.1+signal+.9*mark*(1.-fold));
    lum*= (1.+(9.+23.*rare)*sparkle*twink)*mix(1.,.51,mist);
    float heat=family*.5+.5;
    float ratio=mix(1.-budget,budget,heat);
    float intensity=mix(1.36,ratio*1.81+.036,emerge);
    intensity*=mix(mix(1.-a[5],a[5],heat),1.,emerge);
    intensity*=mix(.9,1.18,emerge);
    vec3 cold=mix(vec3(.022,.048,.55),vec3(.063,.72,1.),sat(.54+.56*crease+.49*shear+.19*signal));
    vec3 fire=mix(vec3(1.,.037,.005),vec3(1.,.38,.054),sat(.51+.64*trail+.21*signal-.26*w));
    float borrow=heat;
    vec3 dye=mix(cold,fire,borrow);
    dye=mix(dye,vec3(1.,.92,.82),sat(.45*rare+.15*focusLine+.058*flare*fold));
    float amount=mix(.224,.055,fold)*mix(.062,1.,emerge)*(1.+2.95*a[24]*fold);
    float brightStrand=bell(sin(14.2*v+2.6*angle+shear*.47+zt)*19.);
    float lit=bell(sin(1.63*angle-zt*1.56+2.7*v)*4.9);
    lum*=.76+fold*(.98*lit+2.08*brightStrand*(.43+lit*2.35));
    if(link){
        float chase=cos(1.185*sum+2.9*v);
        float running=bell(5.2*(bridge-family*chase));
        float vein=bell(6.*sin(18.*v+.64*bridge+.62*zt));
        float eruption=pow(arch,.29)*(.082+vein+.66*thread);
        float drive=(.24+2.64*running)*(.4+2.*a[24]);
        float bright=pow(r.w,5.);
        float linkFade=smoothstep(.01,.29,r.y)*(1.-smoothstep(.72,1.,r.y));
        intensity=passage*linkFade*drive*eruption;
        dye=mix(mix(vec3(.033,.42,1.),vec3(1.,.205,.019),heat),
                vec3(1.,.84,.85),sat(.38*running+.52*vein+.156*rare));
        amount=.021*mix(.83,1.43,fold);
        lum=(.27+2.7*bright)*(1.+8.*sparkle*twink);
    }
    float alpha=amount*lum*atten*outOfPlane*intensity;
    light=dye*alpha*pow(px/540.,2.)*(mag*mag)*pow(2.32/fs,2.);
    diameter=fs;
    return vec3(xy*(depth/2.97),depth/2.97);
}
`;
// Two emissive sheets sampled directly on the GPU. The two large point sets
// share a parametrization. The middle passage sweeps out fibres in four dimensions.
function MakeCurrent(L){
const {W,H,gl}=L;
const vert=`#version 300 es
precision highp float;
precision highp int;
uniform float time, px, aspect, weight, a[32];
out vec3 flux;
${CommonGLSL}
${SheetSample}
uniform float heritage[7];
${SpinLaw}
${PairedFields}
${Birth}
void main(){
    float area; vec3 light, q;
    if(time>=27.9 || gl_VertexID>=3014656){
        q=born(time,light,area);light*=smoothstep(21.7,27.9,time);
    }else if(time<12.5){
        q=paired(time,a,light,area);
    }else{
        q=sheetSample(time,a,light,area);
        if(time<15.46){
            vec3 c; float ar;
            vec3 qb=paired(time,a,c,ar);
            float blend=smoothstep(12.5,15.46,time);
            if(gl_VertexID<2097152){
                q=mix(qb,q,blend);light=mix(c,light,blend);area=mix(ar,area,blend);
            }else{
                light*=blend;
            }
        }
        if(time>=21.25){
            vec3 c; float ar;
            vec3 qb=born(time,c,ar);
            // Keep the curl legible during the expansion. Release groups of
            // generators in turn instead of dissolving all their neighbours.
            float lag=rnd(uint(gl_VertexID)/256u);
            float alpha=smoothstep(21.25+3.99*lag,23.91+3.99*lag,time);
            if(gl_VertexID<2097152){
                vec3 mid=mix(q,qb,alpha);
                float drift=.152*sin(PI*alpha);
                mid.xy=turn(drift*(1.55-length(mid.xy)))*mid.xy;
                q=mid;
                light=mix(light,c,alpha);
                area=mix(area,ar,alpha);
            }else light*=1.-smoothstep(21.25,25.9,time);
        }
    }
    flux=weight*light;
    gl_Position=vec4(2.*q.xy/q.z/vec2(aspect,1.),0.,1.);
    gl_PointSize=area;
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
const uniform=n=>gl.getUniformLocation(p,n), T=uniform('time'),A=uniform('a'),U=uniform('heritage');
gl.useProgram(p);
gl.uniform1f(uniform('aspect'),W/H);gl.uniform1f(uniform('px'),H);
return (t,a)=>{
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(p);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    // Integrate in linear light over a fraction of a frame, before bloom.
    const n=t>=14 && t<28 ? 4:3;
    gl.uniform1f(uniform('weight'),1/n);
    for(let i=0;i<n;i++){
        const ti=t+((i+.5)/n-.5)*.0145;
        const cine=Legacy.frame(ti);gl.uniform1fv(U,new Float32Array(cine.slice(32)));
        gl.uniform1f(T,ti);gl.uniform1fv(A,new Float32Array(cine.slice(0,32)));
        // IDs in the interval [2097152,3014656) belong to the bridge alone.
        gl.drawArrays(gl.POINTS,0,2097152+(cine[21]>0 && ti>=12.5 && ti<25.96?917504:0));
        if(ti>21.7)gl.drawArrays(gl.POINTS,3014656,1572864);
    }
    gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    // Lightfield binds its 2-D plate on unit 1, leaving the first sampler on unit 0.
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
};
}
