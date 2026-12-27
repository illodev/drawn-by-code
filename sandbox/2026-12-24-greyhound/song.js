// The film's clock, measured on the track (private/song.mp3, 260.05 s). No lyrics here: only
// the seconds at which things happen. Everything that needs a time reads it from this file.
//
//   A  0 – 63.385      slow and loose: no grid, cut on events
//   B  63.385 – 155.33 trap: 59 bars of 1.5584 s (154.00 BPM), snare on the third beat
//   C  155.33 – 259.2  the flight: 119.44 BPM, bars of 2.0094 s, the backbeat on 2 and 4
const Song = (() => {
    const FPS = 24, snap = (t) => Math.round(t * FPS) / FPS;
    const B0 = 63.385, BB = 240 / 154, C0 = 155.33, CB = 240 / 119.44;
    return {
        FPS, B0, C0, STOP: 259.45, END: 262.5,   // the music stops dead at STOP; the film holds its last picture in silence, then black
        // bar n (fractions allowed: B(3.5) is its third beat), on a frame
        B: (n) => snap(B0 + n * BB), C: (n) => snap(C0 + n * CB),
        part: (t) => (t < snap(B0) ? 'A' : t < snap(C0) ? 'B' : 'C'),
        // beats since the part began (B and C have a grid; A runs at its loose 82.5)
        beats: (t) => (t < B0 ? t * 82.5 / 60 : t < C0 ? (t - B0) / (BB / 4) : (t - C0) / (CB / 4)),
        // 0 on each beat, up to 1 before the next
        beat: (t) => { const [o, L] = t < C0 ? [B0, BB / 4] : [C0, CB / 4], x = (t - o) / L; return x - Math.floor(x); },
        at: {
            chord: 10.81, voice: 17.54, sirens: 23.1, fire: 26.48, town: 32.2, children: 35.12, world: 36.96, bass: 51.04, hole: 63.0, drop: 63.385,
            // B, the verse: the start of each image it names
            verse: 68.14, plug: 74.5, phone: 75.3, bros: 80.22, yacht: 84.82, vault: 86.64, flock: 91.3, drop2: 92.82, back: 98.92, car: 100.5, queen: 104.74, size: 106.62,
            box: 116.04, watch: 119.16, wall: 122.26, oneOfOne: 125.14, god: 128.56, squad: 131.68, tee: 134.76, spritz: 137.88, twin: 141.38, twinTee: 143.24,
            // the beat stops, one hit, stops, and the last part comes in
            stop: 147.5, hit: 150.64, stop2: 151.83, flight: 155.33,
            // C
            home: 173.24, drones: 174.94, tear1: 178.22, stationed: 180.2, burn1: 186.24, faith: 187.66, burn2: 194.34, pavement: 195.72, tear2: 202.3, nation: 203.68, burn3: 210.36,
            chorus1: 211.76, revolver: 227.56, crosses: 230.42, kiss: 232.24, daughter: 232.46, burn4: 234.44, call: 235.82, harder: 240.34, burn5: 242.44, chorus2: 243.92, lastWord: 251.56, fade: 253.6, silence: 259.2,
        },
    };
})();
