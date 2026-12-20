// Del otro lado · Herencia, for Drawn by Code.
(()=>{
const root=document.currentScript.src.split('/').slice(3,-1).join('/')+'/';
Motion.scene({
    fonts:[{family:'Lora',src:'fonts/Lora-Medium-latin.woff2',descriptors:{weight:'500'}}],
    fps:24,duration:84,logical:[2048,864], audio:{mix:'mix.wav'},
    shots:[[0,7,'Roll'],[7,11.48,'Plunge'],[11.48,14,'Look back'],[14,20,'Rim'],[20,26,'Inner approach'],[26,33,'Two streams'],[33,38.5,'Threads'],[38.5,41,'Dive'],[41,43.75,'Dive through'],[43.75,45.5,'Silence'],[45.5,49.5,'Pairs'],[49.5,57.5,'Exchange'],[57.5,66,'Fold'],[66,74,'Expansion'],[74,80,'Spin'],[80,84,'Signature']],
    uses:['styles/lightfield/lightfield.js',...['clock','path','inflation','legacy','lens','infall','rays','stars','exchange','birth','current','veil','release'].map(m=>root+m+'.js')],
    setup(env){
        const L=Lightfield.make(env);
        L.scene('fall',Infall);
        L.scene('release',Release);
        L.scene('threads',TraceLight);
        return {L,sea:MakeCurrent(L),veil:MakeVeil(L)};
    },
    draw(g,t,env){
        const {L,sea,veil}=env.state;
        let a,name,local=t,exposure=1,stock=1;
        const {e,s}=PulseClock;
        if(t>=43.75 && t<45.5){g.fillStyle='black';g.fillRect(0,0,env.W,env.H);return}
        if(t>=42.5 && t<43.75){stock=e(43.75,42.5,t);exposure=stock**1.8}
        if(t>=45.5){
            stock=s(45.5,46.26,t)*s(84,82.08,t);
            exposure=stock**1.52;
        }
        if(t<41){
            a=Interior.optics(t);name='fall';
            if(t>=33){name='threads';local=t-13;veil(local,a)}
        } else {
            name='release';
            if(t<43.75){local=t-41;a=PulseClock.map(local);veil(t-13,Interior.optics(t))}
            else{local=t-Legacy.start;a=Legacy.frame(local);sea(local,a)}
        }
        // The approaching and receding sides of the spiral leave room at lower right.
        const signed=t>=80;
        if(signed) a[39]=1.93*e(80,81.04,t)**1.68*e(83.97,83.15,t);
        L.render(g,name,{t:local,a,plate:signed?Sign.draw:null,plateKey:'signature',frame:Math.round(local*24),optics:{
            exposure,toe:.004, bloom:.36,bloomWeights:[.73,.91,1,.86,.64,.44,.28],
            halation:[1.,.75,.65], halationFrom:3,
            ca:.00072,soften:.16,vignette:.49,saturation:.996,lift:[.002*stock,.003*stock,.006*stock],
            streaks:{gain:.018,threshold:3.26,length:.21,level:3,rays:13,seed:941,irregular:.84},
            grain:{amount:.033,size:1.55,chroma:.21,floor:.22*stock}
        }});
    }
});
})();
