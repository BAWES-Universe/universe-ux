'use strict';
const colours = {
  orange:'#f0893c',red:'#e5484d',amber:'#f2b53a',lime:'#8ccf45',green:'#2fa36b',teal:'#26b8ac',
  sky:'#5cc3ef',blue:'#3e78f2',violet:'#8b5cf6',pink:'#e86ab0',white:'#e9ecf3',charcoal:'#4b4a57'
};
const expressions = {
  happy:'😄',content:'🙂',cheeky:'😏',puzzled:'😕',worried:'😟',unimpressed:'😒',annoyed:'😠',waving:'👋'
};
const workIcons = {search:'🔎',read:'📖',write:'✍️'};
const spriteCache = new Map();
const surface = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  return c;
};
function prepareSprite(name,image){
  spriteCache.delete(name);
  if(!Object.hasOwn(colours,name)||image.width!==32||image.height!==32){
    throw new Error('A native 32 × 32 Brick frame is required');
  }
  const body=surface(),shadow=surface();
  const ctx=body.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  // Reading pixels can throw on file: URLs. The caller surfaces that failure.
  const original=ctx.getImageData(0,0,32,32).data;
  const colourAt=(x,y)=>{
    const i=4*(y*32+x);
    return 'rgb('+Array.from(original.slice(i,i+3)).join(',')+')';
  };
  const ink=colourAt(3,12);
  // Preserve the original shadow, including the single translucent corner.
  const sg=shadow.getContext('2d');
  sg.drawImage(body,0,31,32,1,0,31,32,1);
  sg.drawImage(body,28,30,1,1,28,30,1,1);
  ctx.clearRect(0,31,32,1);
  ctx.clearRect(28,30,1,1);
  ctx.fillStyle=colourAt(15,23);
  ctx.fillRect(10,22,2,4);
  ctx.fillRect(19,22,2,4);
  const sprite={body,ink,canvas:surface(),poseKey:null,shadow};
  const check=surface().getContext('2d');
  check.drawImage(shadow,0,0);
  check.drawImage(faceTexture(sprite,{face:'original',dx:0,dy:0,blink:false}),0,0);
  const rebuilt=check.getImageData(0,0,32,32).data;
  if(!original.every((value,index)=>value===rebuilt[index])){
    throw new Error('Resting Brick pixels differ from the source frame');
  }
  spriteCache.set(name,sprite);
  return sprite;
}
function faceTexture(sprite,p){
  const key=[p.face,p.dx,p.dy,p.blink].join('/');
  if(sprite.poseKey!==key){
    const g=sprite.canvas.getContext('2d');
    g.clearRect(0,0,32,32);
    g.drawImage(sprite.body,0,0);
    drawBrickEyes(g,sprite.ink,p.face,p.dx,p.dy,p.blink);
    sprite.poseKey=key;
  }
  return sprite.canvas;
}
