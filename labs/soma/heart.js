import {clamp, gpu} from '../viewer.js';
import '../../styles/soma/soma.js';
import '../../styles/soma/film.js';

const views = [['whole','Whole'], ['section','Section'], ['separated','Separated'], ['vessels','Vessels'], ['walls','Walls'], ['valves','Valves']];
const indices = {whole:0, vessels:1, walls:2, valves:3, separated:4, section:5};
const credit = 'Adapted from the Human Reference Atlas <a href="https://doi.org/10.48539/HBM449.SHRV.225">heart</a> and <a href="https://doi.org/10.48539/HBM322.KKFC.394">vasculature</a> by K. Browne and H. Schlehlein · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The beat and fine branches are illustrative.';
const rad = Math.PI / 180;
const whole = s => ['whole','section','separated','film'].includes(s.view);

function fallback(poster) {
    return {
        credit, views, still:true, hint:'Six rendered views · Live anatomy needs WebGL 2.',
        draw(s) { poster.src = new URL(indices[s.view] + '.webp', import.meta.url); poster.alt = s.view + ' heart study'; }
    };
}

export async function create({canvas, poster, at, elapsed, signal}) {
    const {gl, software} = gpu(canvas);
    if (!gl || !window.DecompressionStream) return fallback(poster);
    const dispose = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
    let heart;
    try {
        await import('../../styles/soma/heart.js');
        if (signal.aborted) { dispose(); return; }
        heart = await Soma.make(canvas, SomaHeart, software ? 0 : 1);
    } catch (error) {
        console.warn('Using rendered anatomy', error);
        dispose();
        return fallback(poster);
    }
    const shot = at === null ? null : SomaFilm.shotAt(at);
    const cut = shot ? clamp(Math.round((76-shot.section)/1.42),0,100) : 0;
    const spread = shot ? Math.round(100*shot.split) : 0;

    return {
        credit, action:'heartbeat', dispose,
        hint:'Drag to rotate. Move the cut to reveal the chambers.',
        views: shot ? [['film','Film view'], ...views] : views,
        ranges:[
            {key:'cut', label:'Cut', unit:'%', value:cut, min:0, max:100, when:whole},
            {key:'split', label:'Separation', unit:'%', value:spread, min:0, max:100, when:whole},
            {key:'zoom', label:'Zoom', unit:'%', min:50, max:230, value:100},
            {key:'bpm', label:'Heartbeat', unit:' bpm', value:72, min:30, max:160, fine:true},
            {key:'rotation', label:'Rotation', unit:'°', value:0, min:-180, max:180, fine:true},
            {key:'tilt', label:'Tilt', unit:'°', value:0, min:-70, max:70, fine:true},
        ],
        select(s, params) {
            if (params && !params.has('view') && !shot) {
                if (+params.get('cut') > 0) s.view='section';
                else if (+params.get('split') > 0) s.view='separated';
            }
            s.cut = s.view==='film' ? cut : s.view==='section' ? 50 : 0;
            s.split = s.view==='film' ? spread : s.view==='separated' ? 90 : 0;
            s.rotation = s.view==='section' ? 20 : 0;
            s.tilt = 0;
            s.zoom = 100;
        },
        normalize(s) {
            if (!whole(s)) s.split = s.cut = 0;
            else if (s.cut) s.split = 0;
        },
        change(s, key) {
            if (key !== 'cut' && key !== 'split') return;
            s[key==='cut' ? 'split' : 'cut'] = 0;
            if (s.view!=='film') s.view = s.cut ? 'section' : s.split ? 'separated' : 'whole';
        },
        drag(s, start, x, y) {
            const angle = start.rotation - Math.round(218*x);
            s.rotation = ((angle+180)%360+360)%360 - 180;
            s.tilt = clamp(start.tilt + Math.round(218*y),-70,70);
        },
        clock: () => elapsed,
        reset() { elapsed=0; },
        draw(s, dt) {
            const scale = Math.min(software ? .85 : 1.8, 1700/canvas.clientWidth, 1440/canvas.clientHeight);
            heart.resize(Math.max(1,Math.round(canvas.clientWidth*scale)), Math.max(1,Math.round(canvas.clientHeight*scale)));
            elapsed += dt*s.bpm/72;
            const film = s.view==='film' ? shot : null;
            const split = film && s.split===spread ? film.split : s.split/100;
            const section = film && s.cut===cut ? film.section : s.cut ? 76-1.42*s.cut : 220;
            const solo = whole(s) ? 0 : indices[s.view];
            const base = solo===3 ? 136 : solo===2 ? 180 : 201+122*split;
            const shift = solo===2 ? [-2,24] : solo===3 ? [0,22] : [6*split,-5*split];
            heart.draw({
                t:(film?.t ?? 0)+elapsed, solo, split, section,
                yaw:(film?.yaw ?? .45+.22*split)+rad*s.rotation,
                pitch:(film?.pitch ?? -.11)+rad*s.tilt, roll:film?.roll,
                span:((film?.span ?? base)+Math.abs(s.tilt)*.18)*100/s.zoom,
                shift:film?.shift ?? shift
            });
        }
    };
}
