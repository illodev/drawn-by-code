// Tooth on the ink, pigment in the paper. Only Vera's portrait cel is
// processed. The sea, clouds and pollen have their own painted surfaces.
const PortraitCel=(()=>{
    const {noise,rnd}=Gouache;
    function prepare(width,height){
        const paper=document.createElement('canvas');
        paper.width=width;paper.height=height;
        const g=paper.getContext('2d',{willReadFrequently:true});
        g.lineCap=g.lineJoin='round';
        const dst=g.createImageData(width,height);
        // Keep the original paper grain independent of the film title.
        const r=rnd(2368110906);
        const size=512*512,dx=new Int8Array(size),dy=new Int8Array(size);
        const weight=new Float32Array(size),grain=new Float32Array(size);
        // A fixed field of fibres. The pen picks up colour from the nearest
        // neighbouring stroke and leaves a little warm paper showing through.
        for(let i=0,y=0;y<512;y++)for(let x=0;x<512;x++,i++){
            const a=noise(.18*x,.23*y),b=noise(.25*y+12,.28*x);
            const u=a+.59*noise(x*.047,y*.056)+.70*(r()-.5);
            const v=b+.59*noise(x*.039+7,y*.04)+.70*(r()-.5);
            dx[i]=Math.sign(u)*Number(Math.abs(u)>.4*Math.abs(v));
            dy[i]=Math.sign(v)*Number(Math.abs(v)>.4*Math.abs(u));
            weight[i]=Math.min(.75,.07+.60*Math.max(Math.abs(u),Math.abs(v)));
            grain[i]=6*a+8*b+10*noise(x*.52,y*.6)+6*noise(x*.066,y*.096)+13*(r()+r()-1);
        }
        function composite(target,night){
            const src=g.getImageData(0,0,width,height).data,d=dst.data;
            for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
                const k=((y&511)<<9)+(x&511);
                const j=(x===0||x===width-1||!y||y===height-1)?i:i+4*(dy[k]*width+dx[k]);
                if(!src[i+3]&&!src[j+3]){d[i+3]=0;continue}
                const w=weight[k],a=src[i+3]*(1-w),b=src[j+3]*w;
                const f=b/(a+b),lift=.83*grain[k];
                d[i+3]=a+b;
                d[i]=src[i]+f*(src[j]-src[i])+lift;
                d[i+1]=src[i+1]+f*(src[j+1]-src[i+1])+lift*.90;
                d[i+2]=src[i+2]+f*(src[j+2]-src[i+2])+lift*.73;
            }
            // Night exteriors keep the dark pencil and the ochre of
            // the coat. Lantern light catches the side facing its source.
            if(night){
                const {lamp,warm,water}=night,px=width/1600;
                const band=Math.max(1,Math.round(px*2)),pitch=band*4;
                for(let y=band,i=4*width*band;y<height-band;y++)for(let x=0;x<width;x++,i+=4){
                    if(d[i+3]===0)continue;
                    const u=x/px,v=y/px,l=(u-lamp)*.002;
                    const lampSide=1/(1+l*l*3)*warm,sea=water*(.14+.86*v/900);
                    const top=1-src[i+3-pitch*width]/255;
                    const side=1-src[i+3+(l>0?-pitch:pitch)]/255;
                    const rim=Math.max(.78*top,side);
                    const c=d[i],m=d[i+1],b=d[i+2];
                    d[i]=c*(.82+.24*lampSide)+.028*b+rim*(37+77*lampSide);
                    d[i+1]=m*(.85+.14*lampSide)+b*.034+sea*c*.051+rim*(91+12*lampSide);
                    d[i+2]=b*.91+.096*c+.051*m+sea*.08*c+rim*(118-45*lampSide)+4;
                }
            }
            g.putImageData(dst,0,0);
            target.save();target.resetTransform();target.drawImage(paper,0,0);target.restore();
        }
        return {width,height,g,composite};
    }
    let cel;
    return function paint(target,draw,night){
        const {width,height}=target.canvas;
        if(!cel||cel.width!==width||cel.height!==height)cel=prepare(width,height);
        const {g}=cel;
        g.resetTransform();g.clearRect(0,0,width,height);
        g.save();g.setTransform(target.getTransform());draw(g);g.restore();
        cel.composite(target,night);
    };
})();
