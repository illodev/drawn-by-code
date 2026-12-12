// Still Water, 6 bars of 4/4 at 90 bpm. Run this, then engine/mix.mjs audio.json.
// The struck strings trade sides, the sustained notes stay in the middle.
import fs from 'node:fs';

const rate = 44100, frames = 16*rate, beat = 60/90;
const { sin, exp, PI } = Math, tau = 2*PI;
const left = new Float32Array(frames), right = new Float32Array(frames);
const pitch = n => 440 * 2**((n-69)/12);
function voice(start, duration, level, pan, oscillator) {
    const first = Math.round(start*beat*rate);
    const end = Math.min(first+Math.floor(duration*rate),frames);
    const l = Math.sqrt((1-pan)/2), r = Math.sqrt((1+pan)/2);
    for (let i=first; i<end; i++) {
        const t = (i-first)/rate;
        const signal = oscillator(t)*level*Math.min(1,(duration-t)*10);
        left[i] += l*signal;
        right[i] += r*signal;
    }
}
function string(start, note, level, pan, metal = false) {
    const w = tau*pitch(note);
    voice(start, 4, level, pan, t => {
        const p = w*t+.45*(1-exp(-38*t));
        const body = .68*sin(p)+.32*sin(p*1.003);
        const ring = .38*sin(p*2.004)+.17*sin(p*(metal?2.708:3.006))+.12*sin(p*4.02);
        const click = .15*sin(p*6.75+2.7*sin(p*1.46))*exp(-60*t);
        return (1-exp(-420*t))*(body*exp(-(metal ? .95 : 1.75)*t)+ring*exp(-3.9*t)+click);
    });
}
function swell(start, chord, level) {
    chord.forEach((note,j) => {
        const w = tau*pitch(note);
        voice(start,4.42,level*(j===0?1.26:.61),sin(j*3.9)*.54,t=>{
            const p = w*t+.048*sin(t*tau*4+j);
            const envelope = sin(PI*(t/4.42)**.67)**1.7;
            return envelope*(sin(p)+.51*sin(p*1.004)+.27*sin(p*2)+.16*sin(p*3.003));
        });
    });
}
[
    [38,45,53,64], [34,41,50,57], [36,43,50,55],
    [31,43,53,58,62], [34,41,50,57,65], [38,45,53,64,69],
].forEach((chord,i)=>swell(4*i,chord,i===3?.105:.084));
for (const n of [0,4,8,10.5,12,16,18.5,20]) {
    voice(n,1.9,n===12?.36:.21,0,t=>(1-exp(-150*t))*exp(-3.25*t)*
        sin(tau*55*t+8.8*(1-exp(-26*t))));
}
const melody = [
    [0,69], [.5,74], [1.5,77], [2,76], [3,69], [3.75,65],
    [4,62], [5,65], [6,69], [6.5,72], [7,74], [7.75,77],
    [8,76], [9,72], [9.5,67], [10,62], [10.5,64], [11,67],
    [11.5,69], [11.75,72], [12,74], [13.5,69], [14,67], [15,65],
    [16,62], [16.5,65], [17.5,69], [18,72], [19,69], [19.5,65],
    [20,62], [20.5,69], [21,76], [21.5,74],
];
for (const [at,n] of melody) {
    const pan = .49*Math.cos(at/6*PI);
    string(at,n,at%2===0?.221:.162,pan);
    if (at%2===0) string(at+.019,n-12,.12,-pan*.65);
}
// One spreading chord as the two threads touch, then a short, rising answer.
for (const [i,n] of [62,69,74,77,81,86].entries()) string(12+i*.055,n,.148,(i-2.5)*.24,true);
for (const [i,n] of [77,81,84,86,89].entries()) string(15+i/6,n,.056,-.5+i*.25,true);
for (const at of [0,6,12,20]) string(at,86,.079,0,true);

// Sparse early echoes and a pair of recirculating, damped stereo reflections.
for (const [delay,feedback] of [[.031,.22],[.047,.17],[.083,.18],[.251,.26],[.5,.22]]) {
    const d = Math.round(delay*rate);
    let l=0, r=0;
    for (let i=d;i<frames;i++) {
        l += .44*(left[i-d]-l);
        r += .44*(right[i-d]-r);
        left[i] += feedback*r;
        right[i] += feedback*l;
    }
}
let peak = 0;
for (let i=0;i<frames;i++) peak = Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
const wav = Buffer.alloc(44+frames*4);
wav.write('RIFF');
wav.writeUInt32LE(wav.length-8,4);
wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16);
wav.writeUInt16LE(1,20);
wav.writeUInt16LE(2,22);
wav.writeUInt32LE(rate,24);
wav.writeUInt32LE(rate*4,28);
wav.writeUInt16LE(4,32);
wav.writeUInt16LE(16,34);
wav.write('data',36);
wav.writeUInt32LE(frames*4,40);
for (let i=0;i<frames;i++) {
    const fade = Math.min(1,(frames-1-i)/rate);
    const sample = v => Math.round(30000*fade*Math.tanh(1.48*v/peak));
    wav.writeInt16LE(sample(left[i]),44+4*i);
    wav.writeInt16LE(sample(right[i]),46+4*i);
}
fs.writeFileSync(new URL('score.wav',import.meta.url),wav);
