// The last four seconds carry the byline through the same film curve as the sky.
const Sign = {
    credit: 'illodev × Codex',
    draw(pg) {
        pg.font = '500 40px "Lora"';
        pg.textAlign = 'left';
        pg.textBaseline = 'alphabetic';
        pg.letterSpacing = '1px';
        const [left,right]=Sign.credit.split(' × ');
        const parts = [left,'×',right], gap=17;
        const widths=parts.map(v=>pg.measureText(v).width);
        let x=1916-widths.reduce((a,b)=>a+b)-2*gap;
        for(let i=0;i<3;i++){
            pg.fillStyle=['#ffe1c1','#ffac76','#e5f1ff'][i];
            pg.fillText(parts[i],x,758);
            x+=widths[i]+gap;
        }
    }
};
const Release=`
uniform sampler2D uSea;
vec3 radiance(vec2 p){
    vec3 field=texture(uSea,gl_FragCoord.xy/uRes).rgb;
    if(uA[39]>0.){
        // Partially cancel the field lens's lateral colour at this small size.
        vec4 r=plate(p*(1.-.00114)),g=plate(p),b=plate(p*(1.+.00114));
        field+=uA[39]*vec3(r.a,g.a,b.a)*lin(vec3(r.r,g.g,b.b));
    }
    return field;
}
`;
