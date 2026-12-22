// Who lives in the town. Each one is a silhouette first: a solid nobody else has.
(() => {
    const ball = (s, q, H, rx, ry, rz, e = 1) => (q === 0 ? s.box(rx * 1.75, ry * 1.75, rz * 1.75) : s.superq(rx, ry, rz, e, e, H.seg, H.ring, { phase: q === 1 ? 0.5 : 0 }));
    // the porter: a cone standing on its point, all shoulders, brows like a beam, big hands
    Folk.define('porter', {
        hip: 0.5, body: [[0.17, 0], [0.2, 0.05], [0.24, 0.16], [0.4, 0.62], [0.5, 0.98], [0.53, 1.12], [0.5, 1.2], [0, 1.22]], bodyColors: ['#4b3a63', '#4b3a63', '#f1dfbd', '#c98259', '#c98259', '#c98259', '#d4926a'], deep: 0.74,
        shoulder: [0.46, 0.92, 0.0], arm: [0.46, 0.46, 0.1], leg: 0.1, hipX: 0.1, stanceX: 0.2, handScale: 1.2, skin: '#c98259', sleeve: '#c98259', trousers: '#4b3a63', shoe: '#33263b', shoeScale: 1.2,
        face: [0.86, 0.335], eye: { x: 0.125, y: 0.02, z: -0.005, r: 0.075 }, flatZ: 0.02, brow: { y: 0.005, w: 0.125, t: 0.06, color: '#33263b' }, mouth: { y: -0.27, z: -0.035, w: 0.13, round: 0.05, color: '#5a2b33' },
        nose: (s, q, H) => s.color('#b86f4b').at([0, -0.1, 0.05], [0, 0, 0], () => ball(s, q, H, 0.075, 0.07, 0.1)),
        extra: (s, q, H) => { s.color('#f1dfbd').at([0, 0.5, 0], [0, 0, 0], () => s.lathe([[0.36, -0.04], [0.375, 0], [0.4, 0.05], [0.36, 0.06]], H.seg, { phase: 0.5 })); },
    });
})();
