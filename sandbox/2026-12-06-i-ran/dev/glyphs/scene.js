// i-ran · dev · the kit's hand lettering (CelPaint.letter): every glyph it can draw, to read them.
(() => {
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js'],
        draw(g) {
            g.fillStyle = '#f4ede6';
            g.fillRect(0, 0, 1440, 1080);
            const rows = ['アイウエオカキクケコサシスセソ', 'タチツテトナニヌネノハヒフヘホ', 'マミムメモヤユヨラリルレロワンー', 'ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ', '円本日大新発売0123456789', '山川田中小上米肉古店酒花茶屋丸三一二'];
            rows.forEach((r, j) => { const n = [...r].length, s = Math.min(150, 1380 / (n * 1.08)); CelPaint.letter(g, r, { o: [30, 40 + j * 172], u: [s, 0], v: [0, s] }, { col: '#3e3d7c', w: s * 0.075 }); });
        },
    });
})();
