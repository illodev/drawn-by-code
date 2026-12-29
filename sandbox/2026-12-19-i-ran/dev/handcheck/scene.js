// Isolated trial. The right arm and the edit are left alone.
// The rear arm in Vera's original drawing sheet shows the inside of her
// left forearm. With the palm towards the viewer and +y towards the
// fingers, the thumb leads at +x. In the pump it folds over the palm.
function palm(g,arm,j,tone){
    const {sin,cos,draw:D,stroke:L,mix}=Gouache;
    const [x,y]=arm.wrist,roll=arm.spread/.46;
    const angle=mix(arm.b,arm.hand,.49)+.068*(1-roll);
    const p=(u,v)=>[x+cos(angle)*u-sin(angle)*v,y+sin(angle)*u+cos(angle)*v];
    const c=arm.curl,k=1.6*c;
    const h=46-7*c+3*roll;
    const folded=c>.8;
    const thumb=14.9+6*roll;
    // One skin silhouette from inside the cuff to the four folded tips and
    // back along the radial border. Avoid outlines across the wrist.
    const fingers=folded?
        `C${p(-10,26)} ${p(-8,28)} ${p(-6.5,28)}
         Q${p(-5.4,32.2)} ${p(-1.3,30.6)}
         Q${p(.9,34)} ${p(4,31)}
         C${p(6,33)} ${p(10,31.8)} ${p(10.3,29)}
         Q${p(12,25)} ${p(11.9,22)}
         C${p(15.7,18.3)} ${p(12,12)} ${p(10,9)}`:
        `L${p(-10-2*roll,h-14)}
        Q${p(-9.3-3*roll,h-8)} ${p(-7.5-2*roll,h-8.5)}
        Q${p(-5.9-2*roll,h-9)} ${p(-6.2,25)}
        C${p(-5.8,32)} ${p(-6.1,h-3)} ${p(-3.2+k,h-2.6)}
        Q${p(-1.1+k,h-3)} ${p(-1.53,27)}
        Q${p(-.8,36)} ${p(.5+k,h-1.6)}
        C${p(1.3+k,h+1.5)} ${p(3.8+k,h+.7)} ${p(3.9+k,h-3)}
        L${p(3.3,28)}Q${p(5.5+roll,33)} ${p(6.6+k+roll*4,h-4)}
        C${p(7+k+4*roll,h-.7)} ${p(10+k+4*roll,h-.1)} ${p(10.2+k+4*roll,h-4)}
        Q${p(9.8+k+4*roll,35)} ${p(9.5+roll,25)}
        Q${p(9.2+roll,21)} ${p(11.6+4*roll,23+2*roll)}
        C${p(13.45+5*roll,25+2*roll)} ${p(14+7*roll,29+4*roll)} ${p(16+6*roll,27+3*roll)}
        Q${p(18+6*roll,25+3*roll)} ${p(15.6+4*roll,20)}Q${p(13.9+2*roll,15)} ${p(10,9)}`;
    const path=`M${j(.13,-15)}
        C${j(.42,-17)} ${j(.76,-8.7)} ${p(-7.3,-4)}
        Q${p(-7.35,1)} ${p(-9.8,9)}
        C${p(-11,13)} ${p(-11.5,19)} ${p(-10.2,23)}
        ${fingers}
        Q${p(7.5,4)} ${p(7.7,-2)}
        C${j(.78,8.5)} ${j(.6,14)} ${j(.41,14.4)}
        Q${j(.25,15.2)} ${j(.14,15.5)}Z`;
    g.save();g.clip(D(g,path,tone,'#763c27',.93));
    D(g,`M${j(.26,-24)}L${j(.44,15)}Q${j(.4,-2)} ${j(.66,-8.5)}
        Q${j(.84,-8)} ${p(-7,-3)}L${p(-8,9)}Q${p(-8.5,21)} ${p(-4,22)}
        L${p(-7,28)}L${p(-15,31)}L${j(.88,-23)}Z`,'#b66a45');
    if(folded){
        D(g,`M${p(-11,19)}Q${p(4,14)} ${p(13,19)}
            L${p(12,24)}Q${p(9,25)} ${p(6,22)}
            L${p(2,26)}L${p(-8,23)}Z`,'#b76741');
        L(g,`M${p(-6.5,28)}Q${p(-7,24)} ${p(-5.3,20)}
            M${p(-1.3,30.6)}Q${p(-2.2,25)} ${p(0,20)}
            M${p(4,31)}Q${p(3,27)} ${p(5.7,21)}`,'#903e24',.86);
        D(g,`M${p(10,10)}Q${p(16,16)} ${p(12,22)}
            C${p(7,25)} ${p(-.5,23.5)} ${p(0,21)}
            Q${p(.6,18.2)} ${p(6.7,18)}Q${p(3,15)} ${p(4,11)}`,
            tone,'#9b5335',.8);
        L(g,`M${p(2,20.8)}Q${p(4,19)} ${p(5,20)}
            M${p(6,29)}L${p(8,28.6)}M${p(1,29)}L${p(2,28.8)}`,'#ffc794',.95);
        g.restore();return;
    }
    D(g,`M${p(8,7)}Q${p(1,14)} ${p(6.7,22)}Q${p(6.4,18)} ${p(thumb,24)}
        Q${p(5,17)} ${p(8,7)}`,'#d28459');
    L(g,`M${p(4,9)}Q${p(.2,15)} ${p(4,20)}
        M${p(-7,21)}Q${p(-2,19)} ${p(1,21)}
        M${p(6,29)}L${p(7,28.7)} M${p(-1,29)}L${p(1,28.6)}`,'#aa593d',.54);
    L(g,`M${p(-6,25)}L${p(-5,31)}M${p(-1.53,27)}L${p(-.67,34)}
        M${p(3.3,28)}L${p(4,36)}M${p(10.6,22)}Q${p(9,19)} ${p(7,18)}`,'#94422c',.66);
    g.restore();
}
Motion.scene({
    logical:[2040,1120],duration:1,fps:24,
    uses:['styles/painted-fantasy/paint.js',...['movement','vera','footwear','stride'].map(v=>'sandbox/2026-12-19-i-ran/'+v+'.js')],
    draw(g){
        const {put,box:B,stroke:L}=Gouache;
        g.lineCap=g.lineJoin='round';
        B(g,0,0,2040,1120,'#fff0d6');
        g.fillStyle='#552e22';g.font='italic bold 60px "Bitstream Charter"';
        g.fillText('Vera',78,84);
        g.font='bold 24px Lato';g.fillText('BRAZO IZQUIERDO',246,78);
        g.textAlign='right';g.fillText('CORREO DE LEVANTE',1950,78);
        L(g,'M76 117H1960','#aa7547',1.25);
        const frames=[81,113,195];
        for(let i=0;i<3;i++){
            const f=frames[i],n=f-78;
            const arm=Movement.pose(n,n/24,i===2?'close':'track').arms[0];
            const [wx,wy]=arm.wrist,[ex,ey]=arm.elbow;
            for(let j=0;j<2;j++){
                const x=246+581*i,y=160+453*j;
                g.save();B(g,x,y,553,391,j?'#d1e2d7':'#ead6b9');
                g.beginPath();g.rect(x,y,553,391);g.clip();
                put(g,x+276,y+196,3.54);
                g.translate(-wx-(ex-wx)*.21,-wy-(ey-wy)*.21);
                Stride.arm(g,arm,j?palm:undefined);
                g.restore();g.restore();
                g.font='bold 18px Lato';g.fillStyle='#82432e';g.fillText('F'+f,x+548,y+421);
            }
        }
        g.textAlign='left';g.font='bold 25px Lato';g.fillText('V6',72,211);g.fillText('PRUEBA',72,666);
    }
});
