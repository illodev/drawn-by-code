import {clamp, gpu} from '../viewer.js';
import '../../styles/angio/angio.js';
import '../../styles/angio/bacud.js';
import '../../styles/angio/photometry.js';
import '../../styles/angio/exposure.js';
import '../../styles/angio/fluorescein.js';
import '../../styles/angio/retina.js';
import '../../styles/angio/film.js';

const credit = 'Retinal map adapted from <a href="https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg">L. Bacud’s Fluorescein angiography (2007)</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Fine branches, colour and timing are artistic choices.';
const ranges = [
    {key:'progress', label:'Contrast arrival', min:0, max:100, value:100, unit:'%'},
    {key:'width', label:'Vessel width', min:45, max:180, value:100, unit:'%'},
    {key:'zoom', label:'Zoom', min:65, max:320, value:100, unit:'%'},
    {key:'light', label:'Exposure', min:40, max:165, value:100, unit:'%', fine:true},
    {key:'x', label:'Horizontal shift', min:-320, max:320, value:0, unit:'', fine:true},
    {key:'y', label:'Vertical shift', min:-240, max:240, value:0, unit:'', fine:true},
];
function drag(s, start, x, y, height) {
    const k=height*100/s.zoom;
    s.x=clamp(Math.round(start.x-x*k),-320,320);
    s.y=clamp(Math.round(start.y-y*k),-240,240);
}

// The fitted Canvas 2D study also works on devices without WebGL.
function plate(canvas) {
    const ctx = canvas.getContext('2d');
    const study = RetinaStudy({px:[736,600],fps:24},8);
    canvas.width=736;
    canvas.height=600;
    return {
        credit, timeline:'progress', action:'contrast', hint:'2D study · Drag to pan across the retinal map.',
        views:[['silver','Silver'],['network','Vessels']], ranges,
        drag(s, start, x, y) { drag(s,start,x,y,600); },
        select(s, params) { if (!params?.has('motion')) s.motion=false; },
        change(s,key) { if (key==='progress') s.motion=false; },
        draw(s,dt) {
            if(s.motion && dt) s.progress = (s.progress + dt*18) % 100;
            ctx.fillStyle='#080709'; ctx.fillRect(0,0,736,600);
            ctx.save();
            ctx.translate(368,300);
            ctx.scale(s.zoom/100,s.zoom/100);
            ctx.translate(-368-s.x,-300-s.y);
            ctx.filter='brightness('+s.light+'%)';
            study.render(ctx,'retina',{time:s.progress/100,view:s.view,width:s.width/100});
            ctx.restore();
        }
    };
}

export function create({canvas, at, elapsed}) {
    const {gl, software} = gpu(canvas);
    if (!gl) return plate(canvas);
    const width = software ? 680 : innerWidth < 760 ? 960 : 1504;
    const height = Math.round(width / (at === null ? 1.28 : 16/9));
    const film = AngioFilm.make(width,height,canvas,{credits:false});
    const views = [['amber','Amber'],['silver','Silver'],['network','Vessels']];
    if (at !== null) views.unshift(['film','Film view']);
    const start = at ?? 10.36;
    const position = at === null ? [387,271,485,0,0] : AngioFilm.camera(start);

    return {
        credit, action:'flow', views, ranges,
        hint:'Drag to pan. Change the exposure to compare the same branches.',
        select(s, params) {
            if(s.view==='film') {
                if (!params) elapsed=0;
                s.motion=false;
                s.progress=clamp(Math.round((start+.83)/.1165),0,100);
                s.width=s.light=s.zoom=100;
                s.x=s.y=0;
            }
        },
        change(s,key) {
            if (s.view==='film' && ['progress','width','light'].includes(key)) {
                s.view = start>12 ? 'silver' : 'amber';
            }
        },
        drag(s, old, x, y) { drag(s, old, x, y, position[2]); },
        clock: () => elapsed,
        reset() { elapsed=0; },
        draw(s,dt) {
            elapsed += dt;
            const [x,y,h,r,p] = position;
            const camera = [x+s.x,y+s.y,h*100/s.zoom,r,p];
            if (s.view==='film' && !elapsed) {
                film.draw(start,1,{camera});
                return;
            }
            const tone = s.view==='network' ? 2 : s.view==='silver' || (s.view==='film' && start>12) ? 1 : 0;
            const exposure = [s.width/100,tone,s.progress*.12-1.03,s.light/100];
            film.draw(Math.max(8.9,start)+elapsed,1,{camera,exposure});
        },
        dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    };
}
