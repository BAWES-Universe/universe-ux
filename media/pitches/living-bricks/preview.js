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
const conv=createConversation();
const state={compare:false,strip:false,woka:false,colour:'orange',motion:reduced.matches?'still':'playful',speech:'accent',mode:'text',audio:false};
let energy=[],peaks=[],mood='happy',moodStart=0,turn=null,log=[],tiles=[],nowT=0,playing=!reduced.matches,manual=false;
let currentKey='',playerKey='',lastLayout='',lastStamp=0,lastTick=performance.now(),anim=0,voiceToken=0,revision=0;
let storedChat=null,activeDialog=null,reactionLoop=0;
const names={idle:'Hello',search:'Search',read:'Read',write:'Write',happy:'Found it',puzzled:'Clarify',wait:'Checking',retry:'Blocked',talk:'Speaking',cut:'Stopped',text:'Reply',notice:'Message',rest:'Ready'};
const iconsFor={idle:'smile',happy:'star',puzzled:'question',retry:'locked',notice:'text',rest:'idle'};
function refreshImages(){
  const img=images[state.colour];
  if(img?.naturalWidth&&!spriteCache.has(state.colour)){try{prepareSprite(state.colour,img)}catch{}}
}
function loadAssets(){
  for(const name of [...Object.keys(colours),'woka','human']){
    const img=images[name]=new Image();
    img.onload=()=>{refreshImages();render(true);};
    img.onerror=()=>{if(name in colours){const b=$('[data-v="'+name+'"]');if(b){b.disabled=true;b.title='Colour unavailable'}}};
    img.src=assetURL(name);
  }
}
function makeTiles(){
  const key=[state.compare,state.strip,state.woka].join();
  if(key===lastLayout)return;
  lastLayout=key;tiles=[];$('#tiles').replaceChildren();
  document.body.classList.toggle('compare',state.compare);
  document.body.classList.toggle('strip',state.strip);
  for(const before of state.compare?[true,false]:[false]){
    const pane=node('div','pane '+(before?'before':'after'));
    const row=node('div','row');
    const title=node('div','caption',before?'Today · Reconstructed':state.compare?'Proposed · Mock':'Proposed');
    const tag=node('div','tag');
    const types=state.strip?['brick','woka','human']:[state.woka?'woka':'brick'];
    types.forEach(type=>{
      const name=type==='brick'?'Brick':type==='woka'?'Nova':'Sam';
      const speaker=state.woka?type==='woka':type==='brick';
      const el=node('div','tile');
      const canvas=node('canvas');
      const fallback=node('img');
      fallback.alt='';fallback.hidden=true;
      el.setAttribute('role','img');el.setAttribute('aria-label',name);
      const meter=node('div','meter');meter.hidden=true;
      for(let i=0;i<7;i++)meter.append(node('b'));
      const label=node('div','name',name);
      el.append(canvas,fallback,label,meter);
      row.append(el);tiles.push({el,canvas,ctx:canvas.getContext('2d'),fallback,before,type,speaker,tag,meter,name,frameKey:null});
    });
    pane.append(row,title,tag);$('#tiles').append(pane);
  }
  measure();
}
function measure(){
  const d=Math.max(1,Math.min(2,window.devicePixelRatio||1));
  for(const s of tiles){
    s.w=s.el.clientWidth;s.h=s.el.clientHeight;
    if(s.w<1||s.h<1)continue;
    s.canvas.width=Math.round(s.w*d);s.canvas.height=Math.round(s.h*d);
    s.ctx?.setTransform(d,0,0,d,0,0);s.frameKey=null;
  }
}
function drawStatic(g,img,w,base,size,emote){
  if(!img||!img.naturalWidth)return;
  g.save();g.imageSmoothingEnabled=false;
  g.drawImage(img,Math.round(w/2-size/2),Math.round(base-31/32*size),size,size);
  if(emote){
    g.font=Math.round(Math.max(13,size*.26))+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(emote,w*.5+.45*size,base-size*.84);
  }
  g.restore();
}
function drawTiles(f,force=false){
  const still=state.motion==='still',strip=state.strip;
  for(const s of tiles){
    const {w,h,ctx:g,before,speaker,type}=s;if(!w||!h)continue;
    const name=type==='brick'?state.colour:type;
    const sprite=type==='brick'?spriteCache.get(name):null;
    const img=images[name];
    const face=speaker?f.face:'';
    const cue=speaker?(expressions[face]||workIcons[f.kind]||''):'';
    const alive=!before&&!still&&sprite;
    const spoken=speaker&&f.speaking;
    if(speaker){
      const label=f.kind==='talk'?(f.speaking?'Speaking':'Pause'):f.status||'';
      if(s.tag.textContent!==label)s.tag.textContent=label;
      s.tag.hidden=!!spoken;
      s.el.classList.toggle('voiceOn',!!spoken);
      s.meter.hidden=!spoken;
      if(spoken)[...s.meter.children].forEach((b,i)=>b.style.height=3+(still?6:f.level*(18-Math.abs(3-i)*4))+'px');
    }
    const label=s.name+(speaker?' · '+(face?titleCase(face):f.status||names[f.kind]||'Ready'):'');
    if(s.el.getAttribute('aria-label')!==label)s.el.setAttribute('aria-label',label);
    if(!g){if(s.fallback.dataset.image!==name){s.fallback.src=assetURL(name);s.fallback.dataset.image=name}s.fallback.hidden=false;continue;}
    const drawKey=[name,cue,f.kind,!!alive].join('|');
    if(!force&&!alive&&s.frameKey===drawKey)continue;
    s.frameKey=drawKey;g.clearRect(0,0,w,h);
    const size=strip?Math.min(.39*w,h*.65):Math.min(.57*w,h*.602,266);
    const base=strip?h*.773:h*.519+.34*size;
    if(alive){
      const local=speaker?f:{kind:'rest',age:f.time,time:f.time};
      const p=performBrick(local,state.motion==='playful'&&!local.quiet,.05*Object.keys(colours).indexOf(name));
      if(strip)p.fx=p.fx.filter(item=>item.type!=='dust'&&item.type!=='confetti');
      drawPerformance(g,sprite,p,w/2,base,size);
    }else drawStatic(g,img,w,base,size,cue);
  }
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
const starters=['Find the launch brief','Tell me a joke','هلا بريك'];
function showTranscript(f,force){
  const key=[revision,f.id,f.turn,state.colour,state.woka,state.mode,!!state.audio].join(':');
  if(currentKey===key&&!force)return;
  currentKey=key;
  const entry=turn.messages(f);
  const prior=chat.scrollHeight-chat.scrollTop-chat.clientHeight;
  const visible=[...log,...entry];
  const atEnd=prior<32||force||!manual;
  const nodes=[...chat.children];
  for(let i=0;i<visible.length;i++){
    const item=visible[i];
    const k=JSON.stringify([item,state.colour,state.woka]);
    if(nodes[i]?.dataset.key===k)continue;
    const el=message(item);el.dataset.key=k;
    if(nodes[i])nodes[i].replaceWith(el);else chat.append(el);
  }
  while(chat.children.length>visible.length)chat.lastChild.remove();
  if(atEnd)chat.scrollTop=chat.scrollHeight;
  $('#suggestions').replaceChildren();
  const choices=turn.choices(f);
  choices.forEach(c=>{
    const b=makeButton(c,()=>sendText(c));b.dir='auto';$('#suggestions').append(b);
  });
  $('#suggestions').hidden=!choices.length;
  if(atEnd)chat.scrollTop=chat.scrollHeight;
  $('#suggestions').scrollLeft=0;updateSend();
}
const word={search:'Searching',read:'Reading',write:'Writing',retry:'Access blocked',wait:'Checking',notice:'',idle:'',rest:'',text:'',cut:'Stopped',talk:''};
function frame(kind,age,id,face='',turn=0){
  return {kind,age,time:nowT,face,faceAge:age,peakAge:-1,speaking:false,level:0,id,turn,status:word[kind]||''};
}
function demoConversation(){
  const first=conv.reply('Find the launch brief.');
  const second=conv.reply('What about the budget?');
  const intro=[{me:true,text:'Find the launch brief.'}];
  const found={text:first.text,card:first.card};
  const entries=[[0,'idle','Hello'],[1.5,'search','Search'],[3.5,'read','Read'],[4.8,'write','Write'],[6.5,'text','Found it','happy'],[8.6,'search','Budget'],[10.1,'text','Clarify','puzzled']];
  return {
    duration:12.6,marks:entries.filter((e,i)=>i!==5),items:entries,
    read(t){
      if(t>=this.duration)return frame('rest',t-this.duration,'end','',1);
      const [start,kind,label,face]=entries.filter(e=>t>=e[0]).at(-1);
      return frame(kind,t-start,label,face,t>=8.6?1:0)
    },
    messages(f){
      let msgs=[...intro];
      if(nowT>=6.5)msgs.push(found);
      if(nowT>=8.6)msgs.push({me:true,text:'What about the budget?'});
      if(nowT>=10.1)msgs.push({text:second.text});
      else if(f.status)msgs.push({kind:f.kind,status:f.status});
      return msgs;
    },
    choices:f=>nowT>=10.1?second.choices:nowT>=6.5?first.choices:['Tell me a joke','We did it!','هلا بريك'],
    pending:()=>nowT<6.5||nowT>=8.6&&nowT<10.1
  };
}
function textTurn(text,reply,gv){
  let duration=0;
  const marks=[];
  for(const step of reply.steps){
    marks.push([duration,step.kind,names[step.kind]]);duration+=step.duration;
  }
  if(duration===0){marks.push([0,'notice','Message']);duration=.39}
  const answerAt=duration;
  const echoes=log.slice(-6).filter(v=>!v.me&&v.mood===reply.mood).length;
  const emphasis=/we did it|celebrate|فزنا|سويناها|🎉/i.test(text)||reply.card?.title==='Launch brief';
  const quiet=reply.mood==='happy'&&!emphasis&&echoes>0;
  marks.push([answerAt,'text',reply.mood?titleCase(reply.mood):'Reply',reply.mood]);
  return {
    marks,duration:answerAt+2.5,answerAt,pending:()=>nowT<answerAt,
    read(t){
      if(t>=this.duration)return frame('rest',t-this.duration,'end');
      const [s,k,label,face]=marks.filter(m=>m[0]<=t).at(-1);
      return {...frame(k,t-s,label,face),quiet};
    },
    messages(f){
      const messages=[{me:true,text}];
      if(nowT>=answerAt)messages.push({text:reply.text,card:reply.card,mood:reply.mood});
      else if(f.status)messages.push({kind:f.kind,status:f.status});
      return messages;
    },
    choices:()=>nowT>=answerAt?reply.choices:[],
    commit(){if(!this.committed&&nowT>=answerAt){this.committed=true;conv.restore(gv)}}
  };
}
const voiceTrack=()=>{
  const marks=[[0,'talk','Speak'],[1.78,'wait','Pause'],[2.3,'talk','Resume'],[3.4,'cut','Interrupt'],[4.75,'text','Text','happy']];
  const lines=[{me:true,text:'Find the launch brief.'}];
  const first={text:'I found the launch brief.'},speech={text:'I found the launch brief. Would you like me to…'};
  return {
    duration:7.25,marks,pending:()=>nowT<3.4,
    read(t){
      if(t>=7.25)return frame('rest',t-7.25,'end');
      const f=t>=4.75?frame('text',t-4.75,'Text','happy'):t>=3.4?frame('cut',t-3.4,'Interrupt'):frame('talk',t,t<1.78?'Speak':t<2.3?'Pause':'Resume','content');
      if(f.kind==='talk'){
        f.speaking=t<1.78||t>=2.3;f.level=energy[Math.floor(t*50)]||0;
        const peak=peaks.filter(p=>p<=t).at(-1);
        if(f.speaking&&state.speech==='accent'&&peak!==undefined)f.peakAge=t-peak;
      }
      return f;
    },
    messages(){const m=[...lines,nowT<2.3?first:speech];if(nowT>=3.4)m.push({me:true,text:'Just the link.'});if(nowT>=4.75)m.push({text:'Here’s the launch brief.',card:conv.getBrief()});return m},
    choices:()=>nowT>=4.75?['Summarize it','What about the budget?']:['Reply by text']
  };
};
function stateFrame(){return turn.read(nowT)}
function updateSend(){
  const stop=!!turn?.pending()&&!input.value.trim();
  const kind=stop?'cut':'send';
  const el=$('#send');
  if(el.dataset.ico!==kind){
    el.dataset.ico=kind;el.innerHTML=icon(kind,19);
    el.classList.toggle('stop',stop);
    el.setAttribute('aria-label',stop?'Stop reply':'Send message');el.title=stop?'Stop reply':'Send message';
  }
  el.disabled=!stop&&!input.value.trim();
}
function restoreHistory(){
  // Each reply is a local transaction. A canceled turn never commits its proposed day.
  if(!turn)return;
  if(!manual&&state.mode==='text'){
    conv.reset();
    if(nowT>=6.5)conv.reply('Find the launch brief.');
    if(nowT>=10.1)conv.reply('What about the budget?');
  }
  const entry=turn.messages(stateFrame()).filter(v=>!v.status);
  log.push(...entry);
  if(turn.pending())log.push({notice:'Reply interrupted'});
  if(log.length>70)log=log.slice(-70);
}
function sendText(text){
  if(!text.trim())return;
  if(text==='Reply by text'&&state.mode==='voice'){seek(3.4,true);return;}
  if(state.mode==='voice'&&storedChat){
    const prev=storedChat;storedChat=null;
    const voiceTime=nowT;nowT=prev.nowT;
    log=prev.log;conv.restore(prev.model);
    log.push(...prev.turn.messages(prev.turn.read(nowT)).filter(v=>!v.status));
    nowT=voiceTime;
  }
  restoreHistory();manual=true;
  state.mode='text';state.audio=false;input.value='';
  const baseline=conv.snapshot(),reply=conv.reply(text),next=conv.snapshot();
  conv.restore(baseline);
  launch(textTurn(text,reply,next),true);
  revealMobile();
}
function stopTurn(){
  if(state.mode==='voice'){seek(3.4,true);return}
  restoreHistory();
  manual=true;
  launch({duration:1.4,marks:[[0,'cut','Stopped']],read:t=>t<1.4?frame('cut',t,'Stopped'):frame('rest',t,'end'),
    messages:()=>[],choices:()=>starters,pending:()=>false},true);
}
function revealMobile(){
  if(window.innerWidth<=830&&document.activeElement!==input)$('#stage').scrollIntoView({block:'start',behavior:'instant'});
}
function launch(scene,autoplay=true){
  turn=scene;nowT=0;playing=autoplay;revision++;
  lastTick=performance.now();
  $('#time').max=turn.duration;
  select('mode',state.mode);
  const voice=state.mode==='voice';
  $('#voicepanel').hidden=!voice;$('#timeline').hidden=voice;
  $('#sound').hidden=!voice;
  $('#moments').replaceChildren();
  turn.marks.forEach(([s,k,label,face])=>{
    const b=makeButton(label,()=>{seek(s,true);revealMobile()},iconsFor[face]||iconsFor[k]||(icons[k]?k:'smile'));
    b.dataset.v=label;$('#moments').append(b);
  });
  render(true);syncAudio();wake();
}
function setMode(mode,autoplay=true){
  if(mode==='voice'&&state.mode==='text'&&turn)storedChat={turn,log,manual,nowT,playing,model:conv.snapshot()};
  if(mode==='text'&&storedChat){
    const prev=storedChat;storedChat=null;state.mode=mode;state.audio=false;
    log=prev.log;manual=prev.manual;conv.restore(prev.model);
    launch(prev.turn,false);seek(prev.nowT,prev.playing);return;
  }
  log=[];conv.reset();manual=false;state.mode=mode;
  state.audio=mode==='voice';
  launch(mode==='voice'?voiceTrack():demoConversation(),autoplay);
}
function seek(t,go=playing){
  nowT=Math.max(0,Math.min(turn.duration,t));playing=go;lastTick=performance.now();
  render(true);syncAudio();wake();
}
function playback(){
  const end=nowT>=turn.duration;
  const play=playing&&!end?'pause':end?'replay':'play';
  const key=[play,state.audio,state.mode].join();
  if(playerKey===key)return;playerKey=key;
  $('#replay').hidden=end;
  const b=$('#play');b.innerHTML=icon(play,18);b.setAttribute('aria-label',end?'Play again':titleCase(play));
  $('#sound').innerHTML=icon(state.audio?'on':'off');
  $('#sound').setAttribute('aria-label',state.audio?'Mute preview':'Enable sound');
}
function syncAudio(){
  const tok=++voiceToken;
  if(state.mode!=='voice'||!state.audio||!playing||nowT>=3.4||document.hidden||activeDialog){clip.pause();return}
  clip.currentTime=8+nowT;
  clip.play().catch(()=>{if(tok===voiceToken){state.audio=false;playback()}});
}
function render(force=false){
  if(!turn)return;
  makeTiles();const f=stateFrame();turn.commit?.();
  drawTiles(f,force);showTranscript(f,force);
  if(playing||force){
    const bar=$('#time'),sec=Math.min(turn.duration,nowT);
    bar.value=sec;bar.style.setProperty('--progress',100*sec/turn.duration+'%');
    const clock=s=>s.toFixed(1)+'s';
    const text=clock(sec)+' / '+clock(turn.duration);
    if($('#counter').textContent!==text)$('#counter').textContent=text;
  }
  if($('#moments').dataset.active!==f.id||force){
    $('#moments').dataset.active=f.id;
    select('moments',f.id==='Budget'?'Search':f.id);
  }
  playback();
}
function wake(){
  if(!document.hidden&&!activeDialog&&!anim&&(playing||(nowT>=turn.duration&&state.motion!=='still')))anim=requestAnimationFrame(tick)
}
function tick(stamp){
  anim=0;if(document.hidden||activeDialog)return;
  const delta=Math.max(0,(stamp-lastTick)/1000);lastTick=stamp;
  if(playing){
    if(state.audio&&state.mode==='voice'&&!clip.paused&&!clip.seeking&&nowT<3.4&&clip.currentTime>=8)nowT=clip.currentTime-8;
    else nowT+=delta;
    if(nowT>=3.4&&!clip.paused)clip.pause();
    if(nowT>=turn.duration){nowT=turn.duration;render(true);playing=false;}
    if(stamp-lastStamp>=15){render();lastStamp=stamp;}
  }else if(nowT>=turn.duration&&stamp-lastStamp>62){
    const elapsed=stamp/1000;
    drawTiles({kind:'rest',age:elapsed,time:elapsed,status:''});
    lastStamp=stamp;
  }
  wake();
}
function openDialog(el){
  activeDialog=el;syncAudio();el.showModal();
}
function drawSettings(stamp){
  reactionLoop=0;
  if(activeDialog!==$('#settings'))return;
  const c=$('#portraitDemo canvas'),g=c.getContext('2d');
  if(!g)return;
  const t=(stamp-moodStart)/1000%3.2,sprite=spriteCache.get(state.colour);
  const dpr=2,w=c.clientWidth*dpr,h=c.clientHeight*dpr;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  g.clearRect(0,0,w,h);
  if(state.woka||state.motion==='still'||!sprite){
    drawStatic(g,images[state.woka?'woka':state.colour],w,h*.735,h*.60,expressions[mood]);
  }else{
    const f=t<2.48?frame('reaction',t,'mood',mood):frame('rest',t,'end');
    drawPerformance(g,sprite,performBrick(f,state.motion==='playful'),w/2,h*.746,h*.585);
  }
  if(activeDialog===c.closest('dialog'))reactionLoop=requestAnimationFrame(drawSettings);
}
function customize(){
  moodStart=performance.now();openDialog($('#settings'));
  if(!reactionLoop)reactionLoop=requestAnimationFrame(drawSettings);
}
function chooseColour(name){
  if(!images[name].naturalWidth)return;
  state.colour=name;state.woka=false;moodStart=performance.now();
  refreshImages();updateSettings();render(true);
}
function updateSettings(){
  document.body.classList.toggle('quiet',state.motion==='still');
  select('activity',state.motion);select('palette',state.woka?'':state.colour);select('expressions',mood);
  $('#colourName').textContent=state.woka?'Woka outfit':titleCase(state.colour);
  $('#woka').setAttribute('aria-checked',String(state.woka));
  $('#look').textContent=state.woka?'Woka · Current portrait':state.motion==='still'?'Reduced motion':'';
  $('#moodName').textContent=titleCase(mood);
}
for(const [name,colour] of Object.entries(colours)){
  const b=makeButton('',()=>chooseColour(name));b.style.setProperty('--colour',colour);
  b.dataset.v=name;b.setAttribute('aria-label',titleCase(name));b.title=titleCase(name);$('#palette').append(b);
}
for(const [name,emoji] of Object.entries(expressions)){
  const b=makeButton(emoji,()=>{mood=name;moodStart=performance.now();updateSettings()});
  b.dataset.v=name;b.setAttribute('aria-label',titleCase(name));b.title=titleCase(name);$('#expressions').append(b);
}
for(const [ico,label,text] of [
  ['file','Find the brief','Find the launch brief.'],['question','Ask about budget','What about the budget?'],['calendar','Change the date','Move launch to Thursday'],['locked','Locked file','Check the locked file'],['write','Draft an invite','Draft an invite'],['star','Celebrate','We did it!'],['smile','Tell a joke','Tell me a joke'],['globe','هلا بريك','هلا بريك']]){
  const b=makeButton(label,()=>sendText(text),ico);$('#scenes').append(b);
}
all('#mode button').forEach(b=>b.onclick=()=>{if(b.dataset.v!==state.mode)setMode(b.dataset.v);else seek(0,true)});
all('#speech button').forEach(b=>b.onclick=()=>{state.speech=b.dataset.v;select('speech',state.speech);if(playing||nowT>=3.4)seek(0,true);else render(true)});
all('#activity button').forEach(b=>b.onclick=()=>{state.motion=b.dataset.v;moodStart=performance.now();updateSettings();render(true)});
for(const option of ['compare','strip']){
  const b=$('#'+option);b.onclick=()=>{
    const replay=nowT>=turn.duration&&state.mode==='text'&&state.motion!=='still';
    state[option]=!state[option];press(b,state[option]);if(replay)seek(0,true);else render(true);
  };
}
$('#woka').onclick=()=>{state.woka=!state.woka;updateSettings();render(true)};
$('#adjust').onclick=$('#faces').onclick=customize;
$('#about').onclick=()=>openDialog($('#info'));
all('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
all('dialog').forEach(el=>{
  el.onclose=()=>{activeDialog=null;lastTick=performance.now();syncAudio();wake()};
  el.onclick=e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}};
});
$('#interrupt').onclick=()=>seek(3.4,true);
$('#clear').onclick=()=>{
  storedChat=null;conv.reset();log=[];manual=true;input.value='';state.mode='text';state.audio=false;
  launch({duration:2.5,marks:[[0,'text','Wave','waving']],read:t=>t<2.5?frame('text',t,'Wave','waving'):frame('rest',t,'end'),messages:()=>[{text:'Hey! What should we work on?'}],choices:()=>starters,pending:()=>false});
};
$('#play').onclick=()=>seek(nowT>=turn.duration?0:nowT,!playing);
$('#replay').onclick=()=>seek(0,true);
$('#sound').onclick=()=>{state.audio=!state.audio;syncAudio();playback()};
let dragging=false,wasPlaying=false;
$('#time').onpointerdown=()=>{dragging=true;wasPlaying=playing;playing=false;syncAudio()};
$('#time').oninput=e=>seek(+e.target.value,dragging?false:playing);
function endDrag(){if(dragging){dragging=false;seek(+$('#time').value,wasPlaying)}}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
$('#input').oninput=updateSend;
$('#composer').onsubmit=e=>{
  e.preventDefault();const text=input.value.trim();
  if(!text&&turn.pending())stopTurn();else if(text){input.blur();sendText(text);}
};
document.addEventListener('visibilitychange',()=>{lastTick=performance.now();syncAudio();if(!document.hidden)wake()});
reduced.addEventListener('change',e=>{if(e.matches){state.motion='still';updateSettings();render(true)}});
document.addEventListener('keydown',e=>{if(!activeDialog&&e.code==='Space'&&!e.target.closest('input,button')){e.preventDefault();$('#play').click()}});
new ResizeObserver(()=>{measure();if(turn)drawTiles(stateFrame(),true)}).observe($('#tiles'));
Promise.resolve([0,0,0,0.029,0.04,0.266,0.578,0.724,0.814,1,1,0.87,0.186,0.012,0.013,0.011,0.012,0.015,0.018,0.02,0.444,0.737,0.662,0.689,0.737,0.845,0.947,1,1,1,1,0.871,0.6,0.362,0.511,0.602,0.737,0.8,0.82,0.734,0.747,0.743,0.652,0.581,0.526,0.507,0.475,0.578,0.676,0.713,0.889,0.993,0.992,0.549,0.059,0.002,0.038,0.078,0.101,0.042,0.015,0,0.021,0.067,0.301,0.53,0.619,0.72,0.694,0.676,0.676,0.621,0.661,0.711,0.478,0.037,0.009,0.007,0.01,0.009,0.01,0.011,0.011,0.009,0.01,0.002,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.268,0.494,0.658,0.768,0.92,0.995,0.983,0.786,0.937,0.747,0.336,0.098,0.213,0.376,0.618,0.67,0.726,0.819,0.985,1,0.914,0.874,0.953,0.872,0.742,0.757,0.739,0.729,0.748,0.807,0.829,0.851,0.455,0.001,0.009,0.013,0.057,0.52,0.822,0.817,0.817,0.862,0.762,0.567,0.14,0.019,0.046,0.247,0.494,0.528,0.545,0.472,0.241,0.003]).then(samples=>{
  energy=samples;
  for(let i=20;i<energy.length;i++){
    if(energy[i]>.79&&energy[i]>energy[i-1]&&energy[i]>=energy[i+1]&&(!peaks.length||i-Math.round(peaks.at(-1)*50)>=30))peaks.push(i/50);
  }
}).catch(()=>{energy=[]});
loadAssets();updateSettings();setMode('text',!reduced.matches);

