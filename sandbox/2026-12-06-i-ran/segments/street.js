// i-ran · intro A · «The door bell», «Headphones on», «PLAY» (34.5–41.92 s), drawn for real, on
// the swell and the drum fill (Song.INTRO).
//
//   34.5–36.5 s   The door bell. Inside the video shop, low behind Riku (sets/videoshop.js, its
//                 `door` view): he walks to the glass front with the shop's paper bag pinned under
//                 his left arm, pushes the door's bar handle with his right hand, and the door
//                 swings out onto the lit avenue; the bell on its spring rides with the door and
//                 rings. He steps out and turns to his right, past the window; the closer brings
//                 the door back and the bell rings again.
//   36.5–40.3 s   Headphones on. On the avenue's paving, a close-up from his right front (the
//                 avenue's `pave` view behind him, long lens): he takes the cups at his neck and
//                 lifts the headphones over his ears, the right hand free, the left with the bag
//                 still pinned under its arm; his eyes close with a soft smile on the swell; his
//                 right hand goes down towards the walkman.
//   40.3–41.92 s  PLAY. Close on the walkman at his right hip (cast/walkman.js, the avenue's `hip`
//                 view behind): his right hand comes to rest on the front of his hip and the
//                 thumb goes back onto PLAY; it goes down on the fill (41.45 s) and the reels turn.
//
// One place for the three: Riku comes out of the video shop (R1 on the avenue, its door at
// avenue z 7.95…9.05) and stops on the paving a little further on, at avenue [2.0, 0, 10.0],
// facing down the avenue (+z). The three cameras are all on his right, so he goes to screen
// right in each. VideoShop's metres and the avenue's map as: avenue x = 6.2 + z_vs, avenue
// z = 10.0 − x_vs.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Sky, Avenue, VideoShop, Mob, Hand3, Riku, RikuBack, Walkman.
(() => {
    const I = Song.INTRO, T7 = 34.5, T8 = I.swell, T9 = 40.3, T10 = Song.bar(25), FILL = I.fill;
    const P = CelPaint, { clamp, ease } = Stage, lerp = (a, b, u) => a + (b - a) * u;
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    // a track of keys [s, value]: eased from one to the next (numbers or arrays)
    const track = (keys) => (s) => {
        if (s <= keys[0][0]) return keys[0][1];
        for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) {
            const [a, A] = keys[i - 1], [b, B] = keys[i], u = ease((s - a) / (b - a));
            return Array.isArray(A) ? A.map((x, j) => lerp(x, B[j], u)) : lerp(A, B, u);
        }
        return keys[keys.length - 1][1];
    };

    // ---- #07 · the door: shut until his hand is on it, open to 72° as he pushes, held while he
    // goes through, then the closer brings it back, with a small bounce off the stop
    const doorAt = (s) => {
        if (s < 0.45) return 0;
        if (s < 1.35) return 72 * ease(clamp((s - 0.45) / 0.45));
        const u = clamp((s - 1.35) / 0.5), back = 72 * (1 - u * u);   // the closer speeds it up to the stop
        return s < 1.85 ? back : 4 * Math.exp(-(s - 1.85) * 9) * Math.abs(Math.sin((s - 1.85) * 22));
    };

    // the door, the bell and the sign on the shot's twos (VideoShop.door.state integrates the
    // bell and the sign from the shot's start)
    const DOOR = { doorAt: (tt) => doorAt(tt - T7), t0: T7 };
    function door(g, t, env) {
        VideoShop.back(g, env, 'door', t, { ...DOOR });
    }
    function phones(g, t, env) {
        Stage.leader.draw(g, t, env);
    }
    function play(g, t, env) {
        Stage.leader.draw(g, t, env);
    }

    const SHOTS = [[T7, T8, 'The door bell', door], [T8, T9, 'Headphones on', phones], [T9, T10, 'PLAY', play]];
    Seg.street = {
        from: T7, to: T10,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            s[3](g, t, env);
        },
        post: () => ({}),
        doorAt,
    };
})();
