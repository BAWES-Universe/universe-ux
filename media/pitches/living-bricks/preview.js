'use strict';
const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const icons={
  desktop:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/>',
  expand:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  replay:'<path d="M3 11a9 9 0 1 1 2.2 7M3 5v6h6"/>',
  reset:'<path d="M4 10a8.2 8.2 0 1 1 1.2 7M4 4v6h6"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 4.4a1 1 0 0 1 1.5-.9l12.4 7.6a1 1 0 0 1 0 1.8L7.5 20.5a1 1 0 0 1-1.5-.9Z"/>',
  pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  off:'<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6"/>',
  on:'<path d="M11 4 6 9H3v6h3l5 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  idle:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  read:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  write:'<path d="m4 16 13-13 4 4L8 20l-5 1zM14 6l4 4"/>',
  talk:'<path d="M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4"/>',
  cut:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h6v6H9z" fill="currentColor"/>',
  text:'<path d="M4 18a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3zM7 9h10M7 13h6"/>',
  resize:'<path d="M8 3v5H3M16 3v5h5M3 16h5v5M21 16h-5v5"/>'
};
const icon=(name,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
Object.assign(icons,{
  split:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M12 4v16"/>',
  sliders:'<path d="M3 6h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="6" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M9 9h.01M15 9h.01M8 14q4 5 8 0"/>',
  new:'<path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M10 11l9-9 3 3-9 9-4 1Z"/>',
  send:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  locked:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 1 1 10 0v3M12 14v3"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h3"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  star:'<path d="M11 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2zm8-2v6m-3-3h6"/>',
  file:'<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm7 0v6h6M9 13h6m-6 4h4"/>',
  question:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5.3 2c-1.5 1.4-2.3 1.3-2.3 3m0 3h.01"/>',
  arrow:'<path d="m9 6 6 6-6 6"/>',wait:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
});
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const assetURL=name=>'assets/'+name+'.png';
const node=(tag,cl='',text='')=>{const el=document.createElement(tag);el.className=cl;el.textContent=text;return el};
const makeButton=(text,action,ico)=>{
  const b=node('button');
  if(ico)b.innerHTML=icon(ico);
  b.append(document.createTextNode(text));b.onclick=action;return b;
};
const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
const select=(id,val)=>all('#'+id+' [data-v]').forEach(b=>press(b,b.dataset.v===val));
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const images={},clip=$('#clip'),chat=$('#messages'),input=$('#input');
const state={compare:false,strip:false,woka:false,colour:'orange',audio:false,covered:false};
const demo=textTrack(demoPrompts);
let track=demo, log=[], tiles=[], t=0, playing=!reduced.matches, saved=null;
let inView=false, dialog=null, lastKey='', layout='', raf, timer, stamp, blinking=false;
const visible=()=>inView&&!document.hidden&&!dialog;
const voiceMode=()=>track===voice;
const finished=()=>t>=track.duration;
const labelOf={up:'Reply',upset:'Reply',hop:'Reply',confetti:'Reply',concern:'Couldn’t finish',waiting:'Awaiting approval',talk:'Speaking'};

function loadAssets(){
  for(const name of [...Object.keys(colours),'woka','human']){
    const img=images[name]=new Image();
    img.onload=()=>{
      if(Object.hasOwn(colours,name)){
        try{prepareSprite(name,img)}
        catch(error){img.failed=true;console.warn('Proposed preview unavailable',name,error.message)}
      }
      if(name===state.colour || name==='human' || name==='woka')refresh();
    };
    img.onerror=()=>{
      img.failed=true;
      const b=$('#palette [data-v="'+name+'"]');
      if(b){b.disabled=true;b.title='Colour unavailable'}
      refresh();
    };
    img.src=assetURL(name);
  }
}
function makeTiles(){
  const key=[state.compare,state.strip,state.woka].join();
  if(key===layout)return;
  layout=key;tiles=[];$('#tiles').replaceChildren();
  document.body.classList.toggle('compare',state.compare);
  document.body.classList.toggle('strip',state.strip);
  for(const before of state.compare?[true,false]:[false]){
    const pane=node('div','pane '+(before?'before':'after'));
    const row=node('div','row');
    const title=node('div','caption',before?'Today':'Proposed');
    const tag=node('div','tag');
    const primary=state.woka?'woka':'brick';
    const secondary=state.woka?'brick':'woka';
    const names={brick:'Brick',woka:'Nova',human:'Sam'};
    const types=state.strip?[primary,secondary,'human']:[primary];
    for(const type of types){
      const name=names[type],speaker=type===primary;
      const el=node('div','tile'),canvas=node('canvas'),cue=node('span','cue'),fallback=node('img');
      fallback.alt='';fallback.hidden=true;
      el.setAttribute('role','img');el.setAttribute('aria-label',name);
      const meter=node('div','meter');meter.hidden=true;
      for(const height of [4,10,16,8,13,6]){
        const bar=node('b');bar.style.height=height+'px';meter.append(bar);
      }
      const label=node('div','name',name);
      el.append(canvas,fallback,cue,label,meter);
      row.append(el);tiles.push({el,canvas,ctx:canvas.getContext('2d'),fallback,before,type,speaker,tag,meter,cue,name});
    }
    pane.append(row,title,tag);
    if(!state.strip){
      const controls=node('div','controls');
      for(const type of [secondary,'human']){
        const group=node('figure'),img=node('img');
        img.alt=type==='human'?'Sam, camera off':type==='woka'?'Nova, bot in a Woka outfit':'Brick, camera off';
        group.title=img.alt;
        img.src=assetURL(type==='brick'?state.colour:type);
        group.append(img,node('figcaption','',names[type]));controls.append(group);
      }
      pane.append(controls);
    }
    $('#tiles').append(pane);
  }
}
function drawTiles(f){
  const strip=state.strip;
  let unavailable=!!images[state.colour]?.failed;
  for(const tile of tiles){
    const {el,ctx:g,before,speaker,type,canvas}=tile;
    const w=el.clientWidth,h=el.clientHeight;
    if(!w||!h)continue;
    const name=type==='brick'?state.colour:type;
    const img=images[name];
    const sprite=name===state.colour?spriteCache.get(name):null;
    const alive=!before&&speaker&&!reduced.matches&&sprite&&g;
    if(!g)unavailable=true;
    const face=speaker?f.face:'';
    const emoji=speaker?(expressions[face]||(!alive&&workIcons[f.kind])||''):'';
    const spoken=!!(speaker&&f.speaking);
    const status=speaker?(f.status||labelOf[f.kind]||''):'';
    const pose=alive?performBrick({...f,strip,blink:blinking}):null;
    const key=JSON.stringify([name,img?.naturalWidth,!!img?.failed,w,h,pose,emoji,spoken]);
    if(speaker && tile.tag.textContent!==(spoken?'':status))tile.tag.textContent=spoken?'':status;
    const label=[tile.name,status,face&&titleCase(face)].filter(Boolean).join(' · ');
    if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
    drawChanged(tile,key,visible(),()=>{
      const size=strip?(w>=96&&h>=90?64:32):32*brickScale(Math.min(.54*w,.55*h,256));
      const x=Math.round(w/2), y=Math.round(strip?(size===64?h-14:h*.67):h*.50+size*.34);
      if(speaker){
        el.classList.toggle('voiceOn',spoken);
        tile.meter.hidden=!spoken;
      }
      tile.cue.textContent=emoji;
      tile.cue.style.left=(x+size*.54)+'px';
      tile.cue.style.top=(y-size*.81)+'px';
      tile.cue.style.fontSize=Math.round(Math.max(14,size*.25))+'px';
      if(!g||!img?.naturalWidth){
        el.style.setProperty('--portrait',size+'px');
        el.style.setProperty('--centre',(y-size*15/32)+'px');
        tile.fallback.src=assetURL(img?.failed&&!img.naturalWidth?'orange':name);
        tile.fallback.hidden=false;canvas.hidden=true;return;
      }
      canvas.hidden=false;tile.fallback.hidden=true;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      g.clearRect(0,0,w,h);
      if(alive)drawPerformance(g,sprite,pose,x,y,size);
      else{
        g.imageSmoothingEnabled=false;
        g.drawImage(img,x-size/2,y-size*31/32,size,size);
      }
    });
  }
  $('#fallback').hidden=!unavailable||state.woka;
}
function cardView(card){
  $('#docTitle').textContent=card.title;
  $('#docBody').textContent=card.body;
  $('#docText').textContent=card.details;$('#details').dir=/[\u0600-\u06ff]/.test(card.title)?'rtl':'ltr';
  openDialog($('#details'));
}
function message(item){
  if(item.notice)return node('div','message notice',item.notice);
  const el=node('div','message'+(item.me?' self':''));
  const words=node('div','words');
  const img=node('img');img.src=assetURL(item.me?'human':state.woka?'woka':state.colour);img.alt='';
  words.append(node('div','person',item.me?'You':state.woka?'Nova':'Brick'));
  if(item.status){
    const status=node('div','activity');
    status.innerHTML=icon(icons[item.kind]?item.kind:'wait',16);status.append(document.createTextNode(item.status+'…'));
    words.append(status);
  }else{
    const bubble=node('div','bubble',item.text);bubble.dir='auto';words.append(bubble);
  }
  if(item.card){
    const b=node('button','card');b.innerHTML=icon('file',21);
    b.dir=/[\u0600-\u06ff]/.test(item.card.title)?'rtl':'ltr';
    const label=node('span');label.append(node('b','',item.card.title),node('small','',item.card.body));b.append(label);
    const ar=node('i');ar.innerHTML=icon('arrow',16);b.append(ar);b.onclick=()=>cardView(item.card);words.append(b);
  }
  el.append(img,words);return el;
}
function transcript(f){
  if(lastKey===f.id)return;
  lastKey=f.id;
  const items=[...log,...f.messages], nodes=[...chat.children];
  const follow=track===demo||chat.scrollHeight-chat.scrollTop-chat.clientHeight<36||!nodes.length;
  items.forEach((item,i)=>{
    const key=JSON.stringify([item,state.colour,state.woka]);
    if(nodes[i]?.dataset.key===key)return;
    const el=message(item);el.dataset.key=key;
    if(nodes[i])nodes[i].replaceWith(el);else chat.append(el);
  });
  while(chat.children.length>items.length)chat.lastChild.remove();
  // Rebuild only when the choices change, so a focused suggestion keeps keyboard focus.
  const suggestions=$('#suggestions'), offered=JSON.stringify(f.choices);
  if(suggestions.dataset.offered!==offered){
    suggestions.dataset.offered=offered;
    suggestions.replaceChildren();
    for(const c of f.choices){
      const b=makeButton(c,()=>sendText(c));b.dir='auto';
      suggestions.append(b);
    }
    suggestions.scrollLeft=0;
  }
  suggestions.hidden=!f.choices.length;
  if(follow)chat.scrollTop=chat.scrollHeight;
  $('#turnNumber').textContent=track===demo?'Turn '+(f.index+1)+' of 10':'';
  all('#moments button').forEach((b,i)=>press(b,track===demo&&i===f.index));
  updateSend();
}
function updateSend(){
  const stop=track.read(t).pending&&!input.value.trim();
  const b=$('#send');
  b.innerHTML=icon(stop?'cut':'send',19);
  b.classList.toggle('stop',!!stop);
  b.setAttribute('aria-label',stop?'Stop reply':'Send message');
  b.title=b.getAttribute('aria-label');b.disabled=!stop&&!input.value.trim();
}
function keepHistory(){
  const f=track.read(t);
  log.push(...f.messages.filter(m=>!m.status));
  if(f.pending)log.push({notice:'Reply interrupted'});
  log=log.slice(-70);
  return f;
}
function sendText(text){
  if(!text.trim())return;
  if(voiceMode()){restoreText();cover(false)}
  const f=keepHistory();
  input.value='';
  launch(textTrack([text],f.snapshot,f.previous));
  chat.scrollTop=chat.scrollHeight;
  revealStage();
}
function stopTurn(){
  if(voiceMode()){interrupt();return}
  const f=keepHistory();
  const signal=newReply();
  observeReply(signal,{source:'nearby',steps:{state:'stopped',items:[]}},demoViewer);
  const idle=textTrack([],f.snapshot);
  launch({duration:2.5,read:age=>({...idle.read(0),age,kind:age<2.5?reaction(signal):'rest'})});
}
function revealStage(){
  if($('#stage').getBoundingClientRect().top<0)$('#stage').scrollIntoView({block:'start'});
}
function cover(on){
  state.covered=on;
  document.body.classList.toggle('covered',on);
  $('#blind').hidden=!on;press($('#cover'),on);
  $('#clear').disabled=on;
  chat.scrollTop=chat.scrollHeight;
}
function launch(next,at=0,autoplay=true){
  track=next;lastKey='';
  select('mode',voiceMode()?'voice':'text');
  $('#voicepanel').hidden=!voiceMode();$('#timeline').hidden=voiceMode();
  $('#sound').hidden=!voiceMode();$('#silent').hidden=voiceMode();
  $('#cover').hidden=voiceMode();
  $('#time').max=track.duration;
  $('#time').disabled=$('#play').disabled=$('#replay').disabled=!track.duration;
  seek(at,autoplay);
}
function runDemo(at=0){
  saved=null;log=[];input.value='';state.audio=false;
  launch(demo,at);
  revealStage();
}

// A scripted speaking flag is independent of the optional recording.
// The local stop and the release between phrases are distinct events.
const voice={
  duration:7.4,
  read(age){
    const stoppedBySpeech=age>=3.4;
    const speaking=age<1.78||age>=2.3;
    const kind=age>=4.75&&age<7.25?'up':speechPose({speaking,stoppedBySpeech});
    const messages=[{me:true,text:'Find the launch brief.'},
      {text:age<2.3?'I found the launch brief.':'I found the launch brief. Would you like me to…'}];
    if(stoppedBySpeech)messages.push({me:true,text:'Just the link.'});
    if(age>=4.75)messages.push({text:'Here’s the launch brief.',card:createConversation().getBrief()});
    return {kind,age:age>=4.75?age-4.75:age,status:stoppedBySpeech&&age<4.75?'Interrupted':'',
      id:JSON.stringify([kind,messages.map(m=>m.text)]),speaking:kind==='talk',pending:!stoppedBySpeech,messages,choices:[]};
  }
};
function switchToVoice(){
  if(!voiceMode())saved={track,t,playing,log,input:input.value,covered:state.covered};
  log=[];input.value='';cover(false);
  launch(voice);
}
function restoreText(){
  if(!saved){runDemo();return}
  log=saved.log;input.value=saved.input;cover(saved.covered);
  launch(saved.track,saved.t,saved.playing);saved=null;
}
function interrupt(){
  if(voiceMode()&&t<3.4)seek(3.4,true);
}
let audioAttempt=0;
function syncAudio(){
  const id=++audioAttempt;
  if(!voiceMode()||t>=3.4||!playing||!visible()||!state.audio){
    clip.pause();return;
  }
  clip.currentTime=8+t;
  clip.play().catch(()=>{
    if(id!==audioAttempt)return;
    state.audio=false;player();$('#sound').title='Recording unavailable';
  });
}
function player(){
  const toggle=$('#play'), sound=$('#sound');
  const action=playing?'Pause':finished()?'Replay':'Play';
  if(toggle.title!==action){
    toggle.innerHTML=icon(playing?'pause':'play',17);toggle.title=action;toggle.setAttribute('aria-label',action);
  }
  if(voiceMode()){
    $('#interrupt').disabled=t>=3.4;
    const title=state.audio?'Mute preview':'Play with sound';
    if(sound.getAttribute('aria-label')!==title){
      sound.title=title;sound.setAttribute('aria-label',title);
      sound.innerHTML=icon(state.audio?'on':'off');
    }
  }
  $('#time').value=t;
  $('#time').style.setProperty('--progress',(track.duration?t/track.duration*100:0)+'%');
  const time=t.toFixed(1)+' / '+track.duration.toFixed(1)+'s';
  if($('#counter').textContent!==time)$('#counter').textContent=time;
}
function render(){
  makeTiles();
  const f=track.read(t);
  transcript(f);
  if(visible())drawTiles(f);
  player();
}
function seek(time,autoplay){
  t=Math.max(0,Math.min(time,track.duration));playing=autoplay&&!finished();
  refresh();
}
function tick(now){
  if(!visible()||!playing)return;
  if(now-stamp>=1000/30){
    const previous=t;
    t=Math.min(track.duration,t+(now-stamp)/1000);stamp=now;
    if(voiceMode()&&previous<3.4&&t>=3.4)syncAudio();
    if(finished())playing=false;
    render();
  }
  schedule();
}
function schedule(){
  if(!visible())return;
  if(playing){raf=requestAnimationFrame(tick);return}
  if(!finished()||track.read(t).kind!=='rest'||state.woka||reduced.matches||!spriteCache.has(state.colour))return;
  // One wake for a blink and a second to restore the original portrait.
  const stagger=Object.keys(colours).indexOf(state.colour)*417;
  timer=setTimeout(()=>{
    if(!visible())return;
    blinking=!blinking;
    drawTiles(track.read(t));
    schedule();
  },blinking?108:9400+stagger);
}
function refresh(){
  cancelAnimationFrame(raf);clearTimeout(timer);
  blinking=false;stamp=performance.now();
  render();syncAudio();schedule();
}
function openDialog(el){
  dialog=el;el.showModal();refresh();
}
function settings(){
  select('palette',state.woka?'':state.colour);
  $('#colourName').textContent=state.woka?'Woka outfit':titleCase(state.colour);
  $('#look').textContent=state.woka?'Nova':'Brick';
  $('#swatch').src=assetURL(state.woka?'woka':state.colour);
  $('#woka').setAttribute('aria-checked',String(state.woka));
}
for(const [name,colour] of Object.entries(colours)){
  const b=makeButton('',()=>{
    state.colour=name;state.woka=false;lastKey='';settings();refresh();
  });
  b.style.setProperty('--colour',colour);b.dataset.v=name;
  b.title=titleCase(name);b.setAttribute('aria-label',b.title);$('#palette').append(b);
}
$('#woka').onclick=()=>{state.woka=!state.woka;lastKey='';settings();refresh()};
$('#adjust').onclick=()=>{settings();openDialog($('#settings'))};
$('#about').onclick=()=>openDialog($('#info'));
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(el=>{
  el.onclose=()=>{dialog=null;refresh()};
  el.onclick=e=>{
    const r=el.getBoundingClientRect();
    if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close();
  };
});
for(const [ico,label,text] of [
  ['file','Find the brief',demoPrompts[0]],['locked','Locked file',demoPrompts[1]],
  ['calendar','Move launch',demoPrompts[2]],['question','I’m worried',demoPrompts[4]],
  ['smile','Tease Brick',demoPrompts[5]],['star','Celebrate',demoPrompts[6]],
  ['search','Happy search',demoPrompts[7]],['globe','هلا بريك','هلا بريك']]){
  $('#scenes').append(makeButton(label,()=>sendText(text),ico));
}
demo.entries.forEach((entry,i)=>{
  const b=makeButton('',()=>runDemo(entry.start));
  b.append(node('small','',String(i+1).padStart(2,'0')),node('span','',demoLabels[i]));
  $('#moments').append(b);
});
$('#demo').onclick=()=>runDemo();
$('#cover').onclick=()=>cover(true);
$('#uncover').onclick=()=>cover(false);
$('#silent').onclick=()=>{
  state.compare=true;press($('#compare'),true);
  cover(true);runDemo();
};
all('#mode button').forEach(b=>b.onclick=()=>{
  if(b.dataset.v==='voice')switchToVoice();
  else if(voiceMode())restoreText();
});
for(const view of ['compare','strip']){
  const b=$('#'+view);b.onclick=()=>{
    state[view]=!state[view];press(b,state[view]);refresh();
  };
}
$('#interrupt').onclick=interrupt;
$('#clear').onclick=()=>{
  saved=null;log=[];input.value='';state.audio=false;
  launch(textTrack([]));
};
$('#play').onclick=()=>seek(finished()?0:t,!playing);
$('#replay').onclick=()=>seek(0,true);
$('#sound').onclick=()=>{
  state.audio=!state.audio;
  if(state.audio&&t>=3.4)seek(0,true);else refresh();
};
let dragging=false,wasPlaying=false;
$('#time').onpointerdown=()=>{dragging=true;wasPlaying=playing;seek(t,false)};
$('#time').oninput=e=>seek(+e.target.value,dragging?false:playing);
function endDrag(){
  if(dragging){dragging=false;seek(+$('#time').value,wasPlaying)}
}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
input.oninput=updateSend;
$('#composer').onsubmit=e=>{
  e.preventDefault();const text=input.value.trim();
  if(!text&&track.read(t).pending)stopTurn();
  else if(text){input.blur();sendText(text)}
};
document.addEventListener('visibilitychange',refresh);
reduced.addEventListener('change',refresh);
document.addEventListener('keydown',e=>{
  if(!dialog&&e.code==='Space'&&!e.target.closest('input,button')){e.preventDefault();$('#play').click()}
});
new ResizeObserver(()=>{if(visible())drawTiles(track.read(t))}).observe($('#tiles'));
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe($('#tiles'));
loadAssets();
launch(demo,0,playing);
