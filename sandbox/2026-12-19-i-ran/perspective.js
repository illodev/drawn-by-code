// Camera in stage units. Y points down, Z points out towards the horizon.
// The roof mesh and glints on the clock tower share this camera.
const Perspective=(()=>{
    const {sin,cos}=Math;
    function camera(x,y,z,angle,f,h=450){
        const ca=cos(angle),sa=sin(angle);
        function project(X,Y,Z){
            const dx=X-x,dz=Z-z;
            const depth=dx*sa+dz*ca,scale=f/depth;
            return [800+scale*(dx*ca-dz*sa),h+scale*(Y-y),scale,depth];
        }
        return {position:[x,y,z],lens:[ca,sa,f,h],project};
    }
    const vertex=`#version 300 es
    precision highp float;
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 direction;
    layout(location=2) in vec3 pigment;
    layout(location=3) in vec3 surface;
    uniform vec3 eye,centre;
    uniform vec4 lens,rotation;
    out vec3 pos,n,tint,uv,local;
    out float depth;
    vec3 rotate(vec3 p){
        vec2 q=mat2(rotation.z,rotation.w,-rotation.w,rotation.z)*p.xy;
        return vec3(q.x*rotation.x-p.z*rotation.y,q.y,q.x*rotation.y+p.z*rotation.x);
    }
    void main(){
        local=point;
        pos=centre+rotate(point);
        n=rotate(direction);
        tint=pigment;
        uv=surface;
        vec3 p=pos-eye;
        depth=lens.y*p.x+lens.x*p.z;
        gl_Position=vec4(lens.z*(lens.x*p.x-lens.y*p.z)/800.,
           ((450.-lens.w)*depth-lens.z*p.y)/450.,depth*1.001-48.,depth);
    }`;
    const fragment=`#version 300 es
    precision highp float;
    uniform sampler2D wash;
    uniform vec3 eye;
    in vec3 pos,n,tint,uv,local;
    in float depth;
    out vec4 paint;
    float tooth(vec2 p){
        vec2 i=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        vec4 a=vec4(i.x+43.*i.y)+vec4(0.,1.,43.,44.);
        a=fract(a*.1031);a*=a+33.33;a*=a+a;
        vec4 b=fract(a);
        return mix(mix(b.x,b.y,u.x),mix(b.z,b.w,u.x),u.y)-.5;
    }
    void main(){
        vec3 v=normalize(eye-pos),N=normalize(n);
        if(dot(N,v)<0.) N=-N;
        vec3 col=tint;
        float mat=uv.z;
        if(mat>.5&&mat<1.5){
            vec4 tex=texture(wash,uv.xy,-.42);
            if(tex.a<.44)discard;
            col*=tex.rgb;
        }
        vec2 p=local.xy+local.z*vec2(.31,.77);
        float dry=tooth(p*.55)*.04+tooth(p*.073)*.07+tooth(p*.19)*.026;
        float warm=dot(N,normalize(vec3(-.69,-.55,.47)));
        float sun=smoothstep(-.02,.16,warm);
        vec3 shade=mix(vec3(.70,.63,.77),vec3(1.17,1.02,.85),sun);
        col=col*shade+vec3(.132,.066,.135)*(1.-sun)+max(warm,0.)*vec3(.088,.047,.015);
        if(mat>1.5)col=tint;
        col+=dry*1.35;
        col=mix(col,vec3(.96,.58,.52),smoothstep(530.,3500.,depth)*.55);
        paint=vec4(col,1.);
    }`;
    const sub=(a,b)=>a.map((v,i)=>v-b[i]);
    function normal(a,b,c){
        const [x,y,z]=sub(b,a),[u,v,w]=sub(c,a);
        const q=[y*w-z*v,z*u-x*w,x*v-y*u];
        const d=Math.hypot(...q)||1;
        return q.map(i=>i/d);
    }
    const pigments=new Map();
    function rgb(col){
        if(!pigments.has(col))pigments.set(col,[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255));
        return pigments.get(col);
    }
    function geometry(){
        const data=[];
        function face(pts,col,mat=0,coords=null,ns=null){
            const norm=ns?null:normal(pts[0],pts[1],pts[2]);
            const color=rgb(col);
            for(let j=2;j<pts.length;j++)for(const i of [0,j-1,j]){
                data.push(...pts[i],...(ns?ns[i]:norm),...color,...(coords?coords[i]:[0,0]),mat);
            }
        }
        function box(x,y,z,w,h,d,col,mat=0){
            const a=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]];
            const b=a.map(([X,Y,Z])=>[X,Y,Z+d]);
            face(a,col,mat);face(b,col,mat);
            for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],a[j],b[j],b[i]],col,mat);}
        }
        return {data,face,box};
    }
    function surface(){
        const canvas=document.createElement('canvas');
        const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});
        if(!gl)throw Error('The rooftop shots require WebGL 2');
        const program=gl.createProgram();
        for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
            const sh=gl.createShader(type);
            gl.shaderSource(sh,src);gl.compileShader(sh);
            if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
            gl.attachShader(program,sh);
        }
        gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        const at=name=>gl.getUniformLocation(program,name);
        const cache=new Map(),textures=new Map();
        function start(g,cam,texture){
            if(canvas.width!==g.canvas.width||canvas.height!==g.canvas.height){
                canvas.width=g.canvas.width;canvas.height=g.canvas.height;
            }
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
            gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            gl.uniform3fv(at('eye'),cam.position);gl.uniform4fv(at('lens'),cam.lens);
            if(!textures.has(texture)){
                const id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,id);
                gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
                gl.generateMipmap(gl.TEXTURE_2D);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
                const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
                if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,4);
                textures.set(texture,id);
            }
            gl.bindTexture(gl.TEXTURE_2D,textures.get(texture));
        }
        function draw(label,build,centre=[0,0,0],yaw=0,spin=0){
            if(!cache.has(label)){
                const m=geometry();build(m);
                const vao=gl.createVertexArray();gl.bindVertexArray(vao);
                gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
                gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.data),gl.STATIC_DRAW);
                for(let i=0;i<4;i++){
                    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,12*i);
                }
                cache.set(label,{vao,count:m.data.length/12});
            }
            const {vao,count}=cache.get(label);
            gl.uniform3fv(at('centre'),centre);
            gl.uniform4f(at('rotation'),cos(yaw),sin(yaw),cos(spin),sin(spin));
            gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,count);
        }
        function finish(g){
            g.save();g.resetTransform();g.drawImage(canvas,0,0);g.restore();
        }
        return {start,draw,finish};
    }
    let stage;
    return {camera,stage:()=>stage??=surface()};
})();
