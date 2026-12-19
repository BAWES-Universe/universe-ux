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
function prepareSprite(name, image) {
  const body = surface();
  const shadow = surface();
  const ctx = body.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const source = ctx.getImageData(0,0,32,32);
  const colourAt = (x,y) => 'rgb(' + Array.from(source.data.slice(4*(y*32+x),4*(y*32+x)+3)).join(',') + ')';
  const ink = colourAt(3,12);
  const fill = colourAt(15,23);
  shadow.getContext('2d').drawImage(body,0,31,32,1,0,31,32,1);
  ctx.clearRect(0,31,32,1);
  ctx.fillStyle = fill;
  ctx.fillRect(10,22,2,4);
  ctx.fillRect(19,22,2,4);
  // Only remove the two eyes. The body and bevels always travel in one draw.
  const sprite={body,ink,canvas:surface(),poseKey:null,shadow};
  const check=faceTexture(sprite,{face:'original',dx:0,dy:0,blink:0});
  const cc=check.getContext('2d');
  cc.drawImage(shadow,0,0);
  const rebuilt=cc.getImageData(0,0,32,32).data;
  if(source.data.every((v,i)=>rebuilt[i]===v))spriteCache.set(name,sprite);
  sprite.poseKey=null;
}
function faceTexture(sprite,p){
  const key=[p.face,Math.round(p.dx),Math.round(p.dy),Math.round(p.blink*6)].join('/');
  if(sprite.poseKey!==key){
    const g=sprite.canvas.getContext('2d');
    g.clearRect(0,0,32,32);
    g.drawImage(sprite.body,0,0);
    drawBrickEyes(g,sprite.ink,p.face,p.dx,p.dy,p.blink);
    sprite.poseKey=key;
  }
  return sprite.canvas;
}
