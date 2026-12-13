// The README runs the exact same swim cycle as the interactive cover.
// Render with the normal engine, then encode the loop for GitHub.
Motion.scene({
    logical: [1200, 504], duration: 12, fps: 12,
    uses: ['site/whale.js'],
    setup() {
        const canvas = document.createElement('canvas');
        canvas.width = 1400;
        canvas.height = 1008;
        return { canvas, draw: pelagic(canvas) };
    },
    draw(g, t, {state, W, H}) {
        const accent = '#ff6446';
        g.fillStyle = '#0c0d0f';
        g.fillRect(0, 0, W, H);
        state.draw(t);
        g.drawImage(state.canvas, 443, 12, 731, 526.32);

        // Logo from site/media/favicon.svg, followed by the two-line wordmark.
        g.save();
        g.translate(61, 43);
        g.scale(1.13, 1.13);
        g.lineCap = 'round';
        g.strokeStyle = accent;
        g.lineWidth = 3.1;
        g.stroke(new Path2D('M3 29C13 29 9 10 24 10S35 29 45 29M3 35C14 35 13 16 24 16S34 35 45 35M6 40C17 40 17 22 24 22S31 40 42 40M9 45C18 45 22 28 24 28S30 45 39 45'));
        g.restore();
        function type(text, font, x, y, tracking, color = '#f7f5ef') {
            g.font = font;
            g.fillStyle = color;
            for (const char of text) {
                g.fillText(char, x, y);
                x += g.measureText(char).width + tracking;
            }
            return x;
        }
        const serif = '131px "Liberation Serif", "Times New Roman", serif';
        type('Drawn', serif, 58, 218, -6);
        const by = type('by', 'italic ' + serif, 58, 336, -8);
        const end = type('Code', serif, by + 26, 336, -6);
        type('.', serif, end + 4, 336, 0, accent);
        type('Open-source animation lab', '25px "Liberation Sans", Arial, sans-serif', 64, 422, -.4, '#c7c7c7');
    },
});
