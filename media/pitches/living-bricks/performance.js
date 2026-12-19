'use strict';
// Animation distances live in native 32px sprite coordinates. The foot is at y=0.
const clamp01=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp01(x);return x*x*(3-2*x)};
const wave=(x,a,b)=>ease((x-a)/(b-a));
const gate=(x,a,b,c,d)=>wave(x,a,b)*(1-wave(x,c,d));
const tau=Math.PI*2;
function performBrick(f,playful=true,seed=0) {
  const {kind:k,age:a,face:mood='',peakAge=-1}=f;
  const t=Math.max(0,a), T=f.time||0;
  const p={x:0,h:0,r:0,sx:1,sy:1,face:'open',dx:0,dy:0,blink:0,fx:[],phase:t,prop:null};
  const add=(type,x,y,scale=1,r=0,opacity=1)=>p.fx.push({type,x,y,scale,r,opacity});
  const bleep=(age,x,y,icon='star',size=1)=>{
    if(age<0||age>.8)return;
    add(icon,x,y-5*wave(age,0,.68),size*(.1+.9*gate(age,0,.14,.48,.77)),0,gate(age,0,.08,.53,.78));
  };
  function hop(start,dur,height,spin=0){
    const v=(t-start)/dur;
    if(v<-.27||v>1.56)return;
    const up=clamp01(v),arc=4*up*(1-up);
    const land=gate(v,.92,1.07,1.07,1.38);
    const spring=gate(v,1.18,1.32,1.32,1.56);
    const prep=gate(v,-.27,-.08,-.08,.06);
    const renew=gate(v,0,.12,.12,.36);
    const force=Math.min(1,height/7)*(prep*.12+land*.135-renew*.066-spring*.04);
    p.sy-=force;p.sx+=force*.76;
    p.h+=height*arc;
    p.r+=spin*arc;
    if(height>6&&v>1&&v<1.52)for(const d of [-1,1]){
      const dt=(v-1)/.52;
      add('dust',d*(11+dt*7),-1-Math.sin(dt*Math.PI)*2,1-dt*.68,0,1-dt);
    }
  }
  function pop(age){
    if(age<0||age>1.25)return;
    for(let i=0;i<11;i++){
      const d=i%2?1:-1;
      const q=(age-(i%3)*.044)/1.08;
      if(q<=0||q>=1)continue;
      const x=d*(9+((i*7)%10+5)*(1-(1-q)**3));
      const y=-8-(10+i%4*5)*4*q*(1-q)+q*7;
      add(i%3?'confetti':'star',x,y,(.56+.21*(i%3))*gate(q,0,.14,.58,1),260*q*d,1-q*q);
    }
  }
  if(k==='idle'||k==='rest'){
    const idle=T+seed;
    p.sy=1+.023*Math.sin(tau*idle/3.8);
    p.h=.27+.27*Math.sin(tau*idle/3.8);
    p.r=1.5*Math.sin(tau*idle/5);
    p.dx=2*gate(idle%8,3.2,3.4,4.1,4.25)-2*gate(idle%8,6,6.15,6.58,6.7);
    p.blink=gate(idle%3.8,1.13,1.20,1.23,1.30);
    if(k==='idle'&&t<1.55){
      hop(.16,.52,8.7,-12);hop(.82,.31,3.4,7);
      p.dx=gate(t,.03,.24,.83,1);
      p.face=t<.14?'squeeze':t<.77?'waving':t<1.05?'content':'open';
      bleep(t-.15,14,-22);bleep(t-.28,18,-18,'star',.67);
    }
  }else if(k==='notice'){
    hop(.08,.27,2.8,5);p.dy=1.5;p.dx=1;p.face=t<.15?'startled':'open';
  }else if(k==='search'){
    const u=t%2.74;
    const dir=-gate(u,.10,.46,.73,1.11)+gate(u,.91,1.24,1.68,2.16);
    p.dx=3*(-gate(u,0,.16,.72,.89)+gate(u,.81,1,1.64,1.85));
    p.dy=gate(u,.22,.48,.56,.75)*1.8-gate(u,1.0,1.3,1.45,1.75);
    p.r=13*dir;p.x=3.9*dir;
    p.face=u<.79?'focus':u<1?'squeeze':u<1.78?'puzzled':'open';
    hop(.85,.39,4.8,0);
    p.prop={name:'lens',x:17*dir,y:-20-8*(1-Math.abs(dir))+p.dy,angle:dir*18};
  }else if(k==='read'){
    const u=t%1.52,v=u%.64;
    p.dx=-2+4*wave(v,.02,.50);p.dy=-.6;
    p.face='focus';p.r=-6+10*wave(v,.02,.52);p.blink=gate(u,.54,.59,.60,.67);
    p.sy=1-.06*gate(v,0,.12,.18,.42);
    p.prop={name:'book',x:0,y:3.5,angle:p.r*.4,flip:wave(v,.38,.62)};
  }else if(k==='write'){
    const v=t%.79,beat=v%.1975;
    const dab=gate(beat,.01,.07,.075,.18);
    p.r=4+4*wave(v,0,.6)+3*dab;p.dx=1+wave(v,0,.62);p.dy=1.4;
    p.x=1.5*Math.sin(4*t);p.sy=1-.07*dab;p.sx=1+.045*dab;
    p.face=v>.68?'open':'focus';p.h=1.5*(1-dab);
    p.prop={name:'pen',x:11+5*wave(v,0,.63),y:-3.5*dab-1,angle:7+12*Math.sin(v*22),line:wave(v,0,.58)};
  }else if(k==='retry'||k==='wait'){
    const v=t%3.3;
    p.dx=v<1.5?2:-2;p.dy=-1;p.face=k==='retry'?'worried':'puzzled';
    p.r=9*(1-wave(v,1.2,1.65)*2);p.blink=gate(v,1.28,1.37,1.38,1.46);
    if(k==='retry')bleep(v,16,-21,'sweat');
  }else if(k==='talk'){
    p.dy=-1+wave(t,.13,.39);p.face=t<.28?'happy':'open';
    if(f.speaking!==false){
      hop(.08,.36,3,4);
      if(peakAge>=0&&peakAge<.51){
        const q=peakAge/.51,beat=4*q*(1-q);
        p.h+=4.6*beat;p.r+=beat*(t-peakAge>2?-7:7);
        p.sy+=.05*beat;p.dy-=beat;
      }
    }else p.blink=gate(t,1.84,1.92,1.97,2.05);
  }else if(k==='cut'){
    p.face=t<.52?'startled':'open';
    p.r=-11*gate(t,0,.11,.16,.44)+4*gate(t,.18,.39,.45,.62);
    p.dx=-2;p.dy=-1;p.sy=1-.08*gate(t,0,.08,.12,.31);
    bleep(t,14,-20,'bang');
  }else if(k==='text'||k==='reaction'){
    p.face=mood||'open';p.dy=-2*(1-wave(t,.07,.26));
    switch(mood){
      case 'happy':
        hop(.14,.55,11,-13);hop(.81,.36,4.8,9);hop(1.25,.24,1.9,-3);
        p.face=t<.10?'squeeze':t<.53?'stars':t<1.78?'happy':'content';
        pop(t-.22);
        break;
      case 'waving':
        hop(.14,.5,8.5,-9);hop(.74,.37,4.2,6);
        p.r+=14*Math.sin((t-.24)*11)*gate(t,.16,.42,1.26,1.65);
        p.face=t<.37?'happy':t<1.41?'waving':'open';
        bleep(t-.22,-14,-22);bleep(t-.54,13,-23);break;
      case 'cheeky':
        p.dx=2;p.r=14*gate(t,.04,.35,1.08,1.5);hop(.22,.4,6,4);
        p.face=t<.27?'open':t<1.32?'cheeky':'happy';
        bleep(t-.37,-12,-21,'star',1.3);break;
      case 'content':
        p.face=t<.14?'open':t<1.43?'content':'open';
        p.r=-7*gate(t,0,.32,.99,1.65);
        p.sy=1-.095*gate(t,.07,.19,.21,.4)-.065*gate(t,.4,.54,.59,.85);
        bleep(t-.18,13,-19,'heart');bleep(t-.44,17,-17,'heart',.65);break;
      case 'puzzled':
        p.face=t<.2?'startled':'puzzled';
        p.r=-15*gate(t,.05,.4,.81,1.16)+11*gate(t,.89,1.24,1.72,2.21);
        p.dx=2-4*wave(t,.85,1.05);p.dy=-1.5;
        hop(.95,.28,2.5,0);bleep(t-.18,14,-21,'question');bleep(t-1.12,-14,-20,'question',.86);break;
      case 'worried':
        p.face=t<.28?'startled':'worried';hop(.05,.29,3.1,-9);
        p.r=-6*gate(t,0,.17,1.7,2.2);
        p.x=-2.5*gate(t,.08,.25,1.61,2.28)+Math.sin(t*35)*.69*gate(t,.34,.42,.92,1.31);
        p.sy=1-.11*gate(t,.3,.46,1.41,2.24);p.dy=1.5;bleep(t-.3,13,-19,'sweat');break;
      case 'unimpressed':
        p.dx=-3*gate(t,.16,.3,1.3,1.6);p.dy=-1;
        p.r=-10*gate(t,.2,.5,1.25,1.8);p.sy=1-.1*gate(t,.28,.63,1.15,1.89);break;
      case 'annoyed':
        p.face=t<.19?'squeeze':'annoyed';
        p.x=1.05*Math.sin(t*44)*gate(t,.05,.18,.5,.7);
        hop(.64,.30,5.8,8);hop(1.04,.27,4.8,-7);
        bleep(t-.3,-15,-18,'steam');bleep(t-.69,16,-18,'steam');break;
      default:
        hop(.1,.38,3.2,-5);p.dy=-2*(1-wave(t,.18,.45));p.blink=gate(t,.59,.65,.68,.76);
    }
    const settle=wave(t,1.94,2.42);
    p.dx*=1-settle;p.dy*=1-settle;
    if(t>2.09){p.face='open';p.blink=gate(t,2.09,2.17,2.21,2.32);}
  }
  // Ease into each work pose. The interruption and answer cut on the event.
  if(['search','read','write','wait','retry'].includes(k)){
    const enter=wave(t,0,.14);
    p.r*=enter;p.x*=enter;p.dy*=enter;p.dx*=enter;
    p.sy=1+(p.sy-1)*enter;p.sx=1+(p.sx-1)*enter;
    if(p.prop)p.prop.enter=enter;
  }
  if(!playful){
    p.r*=.58;p.h*=.55;p.x*=.64;p.sy=1+(p.sy-1)*.6;p.sx=1+(p.sx-1)*.6;
    p.fx=p.fx.filter(v=>['sweat','question','bang','heart'].includes(v.type)).slice(0,1);
    if(p.face==='stars')p.face='happy';
  }
  return p;
}
function drawBit(g,type,x,y,s=1,angle=0,opacity=1){
  const pixel={
    star:['..y..','.ywy.','ywwwy','.ywy.','..y..'],
    heart:['.pp.pp.','pwpprrr','ppppprr','.ppprr.','..prr..','...r...'],
    dust:['..w..','wwwww'],steam:['..w..','.ww..','wwww.','wwwww','.www.','..w..'],
    question:['.yyy.','yw.yy','...yy','..yy.','.yy..','.....','.yy..'],
    bang:['yy','yy','yy','yy','..','ww'],
    sweat:['..a..','..aa.','.waa.','awaaa','abba.','.bb..'],
    confetti:['qq','qq','qq','qq']
  }[type];
  if(!pixel)return;
  const colours={w:'#fffde9',y:'#ffd462',p:'#ff92ab',r:'#ff5379',a:'#9ceeff',b:'#55afff',q:['#ffa0c4','#b0ffcc','#79dcff','#ffb152'][Math.floor(Math.abs(y))%4]};
  g.save();g.translate(x,y);g.rotate(angle*Math.PI/180);g.scale(s,s);g.globalAlpha*=opacity;
  for(let j=0;j<pixel.length;j++)for(let i=0;i<pixel[j].length;i++){
    const k=pixel[j][i];if(k==='.'){continue;}
    g.fillStyle=k==='q'?(x>0?'#b29aff':'#ff9766'):colours[k];g.fillRect(i-pixel[j].length/2,j-pixel.length/2,1.035,1.035);
  }g.restore();
}
function drawProp(g,a){
  g.save();g.translate(a.x,a.y);g.rotate(a.angle*Math.PI/180);
  if(a.enter!=null)g.scale(a.enter,a.enter);
  if(a.name==='book')g.scale(.76,.69);
  const ink='#252138',paper='#fff8e4',shade='#dbcfbb';
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  if(a.name==='lens'){
    g.rotate(-.70);rect(-1.65,3.2,3.3,7.1,ink);rect(-.9,4.1,1.8,5.3,'#be79ff');rect(-.9,5.1,1.8,1.2,'#f6ceff');
    for(const [r,c] of [[5.7,ink],[4.85,'#fbfcff'],[3.67,'#63c1f3'],[3.04,'#81dbff']]){
      g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle=c;g.fill();
    }rect(-2.5,-.55,1.1,1.9,paper);rect(-2,-1.4,1,1,paper);
  }else if(a.name==='book'){
    for(const d of [-1,1]){
      g.save();g.scale(d,1);g.rotate(-.17);rect(-.16,-5.6,12.6,9.3,ink);rect(0,-5.2,11.7,8.1,'#9874fa');
      rect(.3,-6.2,10.1,7.9,shade);rect(.5,-6.6,9.8,7.6,paper);
      for(let i=0;i<3;i++)rect(2,-5+i*1.85,6.7-i,.63,'#b9ac9a');g.restore();
    }
    if(a.flip>.01&&a.flip<.99){g.save();g.scale(Math.cos(Math.PI*a.flip),1);rect(0,-8,10,9,'#fffefa');g.restore()}
  }else{
    rect(-4-5*a.line,2,7+5*a.line,1,'#fff5cf');rect(-8-3*a.line,4,9+3*a.line,.7,'#d2befd');
    g.rotate(.61);rect(-2.25,-12.3,4.5,12.6,ink);rect(-1.45,-11.6,2.9,2.35,'#ff86a5');rect(-1.45,-9.3,2.9,1.5,paper);
    rect(-1.45,-7.8,2.9,7.4,'#ec9832');rect(-1.45,-7.8,1.6,7.4,'#ffe169');rect(-1.35,-.4,2.7,1.6,paper);rect(-.65,1.12,1.3,1.3,ink);
  }
  g.restore();
}
function drawPerformance(g,sprite,p,cx,baseline,size){
  const factor=size/32;
  g.save();g.translate(cx,baseline);g.scale(factor,factor);
  const offset=1.1*Math.sin(p.r*Math.PI/180);
  const rot=p.r*Math.PI/180;
  g.save();g.translate(p.x*.75,.55);g.scale(1-.036*p.h,1);
  g.fillStyle='rgba(6,5,20,'+(.43-.018*p.h)+')';
  g.beginPath();g.ellipse(0,0,13.5,1.35,0,0,tau);g.fill();
  g.restore();
  g.save();
  // Pivot around the bottom corner on contact, rotating the entire textured quad in flight.
  const foot=13*p.sx*Math.abs(Math.sin(rot));
  const contactY=foot*(1-clamp01(p.h/7)*.70);
  g.translate(p.x-offset,-p.h-contactY);g.rotate(rot);g.scale(p.sx,p.sy);
  g.imageSmoothingEnabled=false;
  g.drawImage(faceTexture(sprite,p),-16,-31,32,32);
  g.restore();
  if(p.prop)drawProp(g,p.prop);
  for(const piece of p.fx)drawBit(g,piece.type,piece.x,piece.y,piece.scale,piece.r,piece.opacity);
  g.restore();
}
