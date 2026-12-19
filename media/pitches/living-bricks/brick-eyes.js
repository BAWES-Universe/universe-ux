// Each cell is one source pixel. '#' uses the Brick outline and 'o' is a glint.
const brickEyePoses = {
    original:   ['o#', '##', '##', '##'],
    open:       ['o##', '###', '###', '###', '###'],
    happy:      ['.##.', '#o##', '####', '#..#'],
    content:    ['#..#', '####', '.##.'],
    cheeky:     ['#...', '####', '.###'],
    puzzled:    ['.##.', '#o##', '####', '####', '####', '.##.'],
    worried:    ['..##', '.#o#', '####', '####', '.###'],
    unimpressed:['####', '.o##', '.###'],
    annoyed:    ['##..', '#o#.', '####', '.###'],
    waving:     ['..#.', '.###', '##.#', '#...'],
    startled:   ['.##.', '#o##', '####', '####', '####', '.##.'],
    focus:      ['.###', '##o#', '####', '.##.'],
    squeeze:    ['##..', '.###', '##..'],
    stars:      ['..#..', '.###.', '##o##', '.###.', '..#..'],
    hearts:     ['.#.#.', '#o###', '#####', '.###.', '..#..'],
};

function drawBrickEyes(ctx, ink, expression, dx = 0, dy = 0, blink = 0) {
    const original = expression === 'original';
    const shiftX = original ? 0 : Math.max(-3, Math.min(3, Math.round(dx)));
    const shiftY = original ? 0 : Math.max(-3, Math.min(2, Math.round(dy)));
    const closure = original ? 0 : Math.max(0, Math.min(1, blink));
    ctx.save();
    for (let side = 0; side < 2; side++) {
        const wink = expression === 'cheeky' || expression === 'waving';
        const pose = wink && side === 0 ? 'open' : expression;
        const pixels = Object.hasOwn(brickEyePoses, pose) ? brickEyePoses[pose] : brickEyePoses.open;
        const width = pixels[0].length;
        const height = Math.max(1, Math.round(pixels.length * (1 - closure)));
        const offset = expression === 'puzzled' ? (side ? -1 : 1) : 0;
        const x = (side ? 19 : 10) - Math.floor((width - 1) / 2) + shiftX;
        const y = Math.min(29 - height, Math.max(17, 24 - Math.ceil(height / 2) + shiftY + offset));
        const mirror = side && ['worried', 'annoyed', 'squeeze', 'focus'].includes(expression);
        ctx.fillStyle = ink;
        if (height === 1) {
            ctx.fillRect(x, y, width, 1);
            continue;
        }
        for (let row = 0; row < height; row++) {
            const line = pixels[Math.floor((row + 0.5) * pixels.length / height)];
            for (let col = 0; col < width; col++) {
                const mark = line[mirror ? width - 1 - col : col];
                if (mark === '.') continue;
                ctx.fillStyle = mark === 'o' && height > 2 ? '#fff' : ink;
                ctx.fillRect(x + col, y + row, 1, 1);
            }
        }
    }
    ctx.restore();
}
