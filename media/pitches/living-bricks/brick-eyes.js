'use strict';
// Each character is one pixel. The original ink and white glint follow the
// loaded look. No expression reaches the bevel, highlight line or silhouette.
const brickEyePoses = {
  original:    ['o#','##','##','##'],
  open:        ['o##','###','###','###','###'],
  waiting:     ['.##.','#o##','####','####','.##.'],
  happy:       ['.##.','#..#','#..#'],
  cheeky:      ['...#','####','.##.'],
  puzzled:     ['o##','###','###','###'],
  worried:     ['..##','.##.','....','o##.','###.','###.'],
  unimpressed: ['####','.o##','.###'],
  annoyed:     ['#...','.###','....','.o##','.###'],
  waving:      ['..#.', '.###','##.#','#...'],
  focus:       ['.###','##o#','####','.##.'],
  squeeze:     ['##..','.###','##..'],
  blink:       ['###']
};

function drawBrickEyes(ctx,ink,expression,dx=0,dy=0,blink=false) {
  const wink=expression==='cheeky'||expression==='waving';
  for(let side=0; side<2; side++){
    const name=blink?'blink':wink&&side===0?'open':expression;
    const pixels=brickEyePoses[name]||brickEyePoses.original;
    const width=pixels[0].length;
    const x=(side?19:10)-Math.floor((width-1)/2)+dx;
    const offset=name==='puzzled'?(side?-1:1):0;
    const y=Math.max(19,Math.min(27-pixels.length,24-Math.ceil(pixels.length/2)+dy+offset));
    const mirror=side&&['worried','annoyed','squeeze','focus'].includes(name);
    for(let i=0;i<pixels.length;i++){
      for(let j=0;j<width;j++){
        const mark=pixels[i][mirror?width-1-j:j];
        if(mark==='.')continue;
        ctx.fillStyle=mark==='o'?'#fff':ink;
        ctx.fillRect(x+j,y+i,1,1);
      }
    }
  }
}
