import {gpu} from '../viewer.js';
import '../../styles/soma/blood.js';

export function create({canvas, poster, at}) {
    const {gl,software} = gpu(canvas);
    canvas.classList.add('wide');
    const credit = 'A separate, illustrative change of scale. The cells, vessel wall and motion are generated in code.';
    if (!gl) {
        poster.src = new URL('./flow.webp', import.meta.url);
        poster.alt = 'Red cells inside a curved vessel';
        return {still:true, credit, hint:'Rendered view · Live flow needs WebGL 2.', draw() {}};
    }
    const width = software ? 600 : innerWidth < 760 ? 880 : 1440;
    const render = SomaFlow.make(width, Math.round(width*9/16),canvas);
    return {
        credit, action:'flow', timeline:'time', hint:'Pause and scrub through the vessel to follow a cell.',
        ranges:[
            {key:'time', label:'Position', min:0, max:520, value:at===null ? 214 : Math.round((at-17.35)*100), format:v=>(v/100).toFixed(2)+' s'},
            {key:'speed', label:'Speed', min:10, max:200, value:100, unit:'%'},
            {key:'zoom', label:'Zoom', min:80, max:180, value:100, unit:'%', fine:true}
        ],
        change(s, key) { if (key==='time') s.motion=false; },
        draw(s, dt) {
            if (dt) s.time = (s.time + dt*s.speed) % 520;
            render(s.time/100,s.zoom/100);
        },
        dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    };
}
