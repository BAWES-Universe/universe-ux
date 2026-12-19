'use strict';
// All geometry uses native pixels. The caller chooses one moment based on
// authorized reply events. Age alone never creates a mood, tool or success.
function performBrick({kind,age=0,face='',strip=false,blink=false}){
  const t=Math.max(0,age);
  const p={x:0,h:0,r:0,sx:1,sy:1,face:'original',dx:0,dy:0,blink:false,prop:null,fx:[]};
  if(kind==='rest'){
    p.blink=!!blink;
  }else if(kind==='search'){
    // Eyes lead the lens as it scans a broad U across the top of the tile.
    const u=t%2.4;
    const scan=Math.cos(Math.PI*2*(u-.30)/2.4);
    p.dx=Math.round(-2*Math.cos(Math.PI*2*(u-.16)/2.4));
    p.dy=-1;
    p.face='focus';
    p.prop={name:'lens',x:Math.round(-15*scan),y:-27+Math.round(5*scan*scan)};
  }else if(kind==='read'){
    const u=t%.96;
    p.face='focus';
    p.dx=Math.round(-2+4*Math.min(1,u/.60));
    p.dy=u<.38?0:1;
    p.blink=u>=.84&&u<.93;
    p.prop={name:'book',flip:u<.64?0:1+Math.floor((u-.64)/.08)};
  }else if(kind==='write'){
    const u=t%1.16;
    const trace=Math.round(9*Math.min(1,u/.90));
    p.face='focus';
    p.dx=u<.39?1:2;
    p.dy=1;
    p.prop={name:'pen',x:3+trace,y:u>.92?-3:Math.round(Math.cos(u*21)),trace};
  }else if(kind==='waiting'){
    p.face='waiting';
    p.dy=t<.08?0:t<.16?-1:-2;
  }else if(kind==='talk'){
    p.face='open';
    p.dy=-1;
  }else if(kind==='concern'&&t<2){
    p.face='worried';
    p.dy=t<.16?-1:0;
    p.blink=t>=1.86&&t<1.97;
  }else if(kind==='upset'&&t<2){
    p.face=['puzzled','worried','unimpressed','annoyed'].includes(face)?face:'worried';
    p.blink=t>=1.86&&t<1.97;
  }else if(kind==='up'&&t<.88){
    p.face='open';
    p.dy=t<.08?0:t<.16?-1:t<.63?-2:t<.73?-1:0;
  }else if((kind==='hop'||kind==='confetti')&&t<1.34){
    // Anticipation, one ballistic arc, then soft eyes at touchdown. The
    // entire silhouette moves as a single unrotated native sprite.
    const phase=Math.max(0,Math.min(1,(t-.14)/.60));
    p.h=Math.round((strip?7:10)*4*phase*(1-phase));
    p.face=t<.14?'squeeze':t>=.74&&t<.85?'blink':
      face==='waving'||face==='cheeky'?face:'happy';
    if(t>=1.19)p.face='open';
    if(kind==='confetti'&&!strip){
      for(let i=0;i<confettiArcs.length;i++){
        const [to,height,delay]=confettiArcs[i];
        const u=(t-.20-delay)/.91;
        if(u<=0||u>=1)continue;
        const side=Math.sign(to);
        const x=side*Math.round(12+(Math.abs(to)-12)*(1-(1-u)**5));
        const y=Math.round(-8-height*4*u*(1-u)+5*u);
        p.fx.push({type:'confetti',x,y,color:i%5,wide:(Math.floor(u*7)+i)%2});
      }
    }
  }
  return p;
}

const propInk={
  k:'#231c39',p:'#fff5de',w:'#fff',r:'#f89991',m:'#efa042',y:'#ffda65',
  a:'#90e7ff',b:'#5caff7',v:'#ac8bff',d:'#7161c1',t:'#a8a2b5',s:'#d8d3ec'
};
const lensPixels=[
  '...kkkkk.......',
  '..kwwwwwk......',
  '.kwbbbaawk.....',
  'kwbaawaaawk....',
  'kwbawaaaawk....',
  'kwbaaaaaawk....',
  'kwaaaaaabwk....',
  'kwaaaaabbwk....',
  '.kwaaabbwkk....',
  '..kwwwwwkvkk...',
  '...kkkkkkwvk...',
  '.........kvvk..',
  '..........kvvk.',
  '...........kvvk',
  '............kdk',
  '.............k.'
];
const bookPixels=[
  '.kkkkkk.......kkkkkk.',
  'kppppppkk...kkppppppk',
  'kpttttpppkkkpppttttpk',
  'kpppppppppspppppppppk',
  'kpttttttppsppttttttpk',
  'kpppppppppspppppppppk',
  'kdvvvvvpppspppvvvvvdk',
  '.kkkkkkvvvdvvvkkkkkk.',
  '.......kkkkkkk.......'
];
const penPixels=[
  '........kk..',
  '.......krrk.',
  '......kprrrk',
  '.....kywprk.',
  '....kyymwk..',
  '...kyymmk...',
  '..kyymmk....',
  '.kpymmk.....',
  '.kppmk......',
  '.kppk.......',
  'kppk........',
  'kkk.........'
];
function pixelArt(g,pixels,x,y){
  for(let row=0;row<pixels.length;row++){
    for(let col=0;col<pixels[row].length;col++){
      const mark=pixels[row][col];
      if(mark==='.')continue;
      g.fillStyle=propInk[mark];
      g.fillRect(x+col,y+row,1,1);
    }
  }
}
function drawProp(g,a){
  if(a.name==='lens'){
    pixelArt(g,lensPixels,a.x-5,a.y-5);
  }else if(a.name==='book'){
    pixelArt(g,bookPixels,-10,-3);
    if(a.flip){
      const width=[0,7,3,3,7][a.flip];
      g.fillStyle=propInk.w;
      g.fillRect(a.flip>2?1-width:1,-3,width,6);
      g.fillStyle=propInk.s;
      g.fillRect(a.flip>2?1-width:width,-3,1,6);
    }
  }else if(a.name==='pen'){
    g.fillStyle=propInk.s;
    g.fillRect(0,4,12,1);
    g.fillStyle=propInk.p;
    g.fillRect(2,2,1+a.trace,1);
    pixelArt(g,penPixels,a.x,a.y-10);
  }
}
// The two fans use different trajectories to stay legible at small sizes.
const confettiArcs=[
  [-18,32,0],[19,26,0],[-24,22,.01],[15,31,.01],[-16,24,.04],
  [21,18,.02],[-20,15,.03],[16,13,.02],[-24,9,.05],[21,8,.08],
  [-16,6,.08],[15,5,.06]
];
const confettiPalette=['#fc86ae','#7aebcc','#80cdff','#bc9afa','#ffda6b'];
const brickScale=size=>Math.max(1,Math.round(size/32));
function drawPerformance(g,sprite,p,cx,baseline,size){
  const factor=brickScale(size);
  g.save();
  g.imageSmoothingEnabled=false;
  g.translate(Math.round(cx),Math.round(baseline));
  g.scale(factor,factor);
  g.drawImage(sprite.shadow,-16,-31);
  g.drawImage(faceTexture(sprite,p),p.x-16,-31-p.h);
  if(p.prop)drawProp(g,p.prop);
  for(const bit of p.fx){
    g.fillStyle=confettiPalette[bit.color];
    g.fillRect(bit.x,bit.y,bit.wide?3:1,bit.wide?1:3);
  }
  g.restore();
}
