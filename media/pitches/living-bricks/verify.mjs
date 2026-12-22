// Run with Node. Exercise the same scripts and ten-message exchange as the preview.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const portable=execFileSync(process.execPath,[fileURLToPath(new URL('standalone.mjs',import.meta.url))],{encoding:'utf8'});
assert.doesNotMatch(portable,/<script src=|<link rel="stylesheet"|assets\/|@font-face/);
assert.equal(portable.match(/data:image\/png;base64,/g).length,14);
assert.match(portable,/data:audio\/mp4;base64,/);
const renderer = ['brick-eyes.js','motion.js','performance.js'].map(read).join('\n');
const {performBrick,createConversation,colours,expressions,personMood,
  forViewer,newReply,observeReply,reaction,speechPose,drawChanged,textTrack,demoPrompts} =
  runInNewContext([renderer,read('dialogue.js'),read('policy.js'),
    '({performBrick,createConversation,colours,expressions,personMood,forViewer,newReply,observeReply,reaction,speechPose,drawChanged,textTrack,demoPrompts})'
  ].join('\n;'));

assert.equal(Object.keys(colours).length,12);
assert.equal(Object.keys(expressions).length,8);
const chat=createConversation();
const doc=chat.reply('Find the launch brief.');
assert.equal(doc.steps.map(x=>x.kind).join(','),'search,read,write');
assert.match(doc.card.body,/Tuesday/);
assert.equal(chat.reply('What about the budget?').mood,'');
assert.match(chat.reply('Ad budget').text,/300/);
assert.match(chat.reply('Move launch to Thursday').text,/Thursday/);
assert.match(chat.reply('No, Friday').text,/Friday/);
assert.match(chat.getBrief().body,/Tuesday/);
const before=chat.snapshot();
chat.reply('Confirm move');
assert.match(chat.getBrief().body,/Friday/);
chat.restore(before);
assert.match(chat.getBrief().body,/Tuesday/);
chat.reply('Cancel');
chat.reply('Confirm move');
assert.match(chat.getBrief().body,/Tuesday/);
assert.match(chat.reply('هلا بريك').text,/هلا/);
assert.match(chat.reply('شنو الميزانية؟').text,/ميزانية/);
assert.notEqual(chat.reply('Tell me a joke').text,chat.reply('Another one').text);

// Words that only contain a day name must not move the date, and "Make it shorter" stays a copy request.
for(const [prompt,approval] of [['نكتة واحدة',false],['عطني واحد',false],['خله الخميس',true],['خله يوم الاحد',true],['بالخميس',true],['خله عالخميس',true],['انقل الإطلاق عالأحد',true],['خله بيوم احد',true],
  ['Make it shorter',false],['Make it Thursday',true]]){
  const talk=createConversation();
  talk.reply('Draft an invite');
  assert.equal(!!talk.reply(prompt).card,approval,prompt);
}
const shorter=createConversation();
shorter.reply('Draft an invite');
assert.match(shorter.reply('Make it shorter').text,/hello/);
assert.match(createConversation().reply('Make it later').text,/Which day/);
assert.doesNotMatch(createConversation().reply('شنو ناقصه؟').text,/بريك فتح/);
for(const prompt of ['اكتب story','اكتب قصة','قصة','القصة']) assert.match(createConversation().reply(prompt).text,/بريك فتح/,prompt);

// Identical work can accompany different moods. A joke request and an
// outgoing question do not supply a mood. A failed lookup can still carry 😄.
for(const [prompt,mood,kind] of [
  ['Find the brief','','up'],['Tell me a joke','','up'],['Move the launch','','up'],
  ['We did it! Check the locked file.','happy','concern'],
  ['We did it! Unknown status','happy','concern'],['We did it! Simulate error','happy','concern'],
  ['We did it! Move launch to Thursday.','happy','waiting'],
  ['I’m worried. Find the launch brief.','worried','upset'],
  ['I’m confused','puzzled','upset'],['I’m annoyed','annoyed','upset'],
  ['Not funny','unimpressed','upset'],['Goodbye','waving','hop'],
  ['You’re such a square','cheeky','hop'],['Just kidding 😏 Find the brief','cheeky','up'],
  ['سويناها!','happy','hop'],['ملف مقفل','','concern']
]){
  const entry=textTrack([prompt]).entries[0];
  assert.equal(personMood(prompt),mood,prompt);
  assert.equal(entry.answer.mood,mood,prompt);
  assert.equal(entry.kind,kind,prompt);
}

// Filter before changing any reply state, even for terminal errors.
const nearby={source:'nearby'}, viewer='person-a';
assert.ok(forViewer(nearby,viewer));
assert.ok(forViewer({...nearby,onlyFor:viewer},viewer));
for(const [event,who] of [
  [{},viewer],[{source:'dm',onlyFor:viewer},viewer],[{source:'direct'},viewer],
  [{...nearby,onlyFor:'person-b'},viewer],[{...nearby,onlyFor:viewer},undefined]
]){
  const reply=newReply();
  assert.equal(forViewer(event,who),false);
  assert.equal(observeReply(reply,{...event,isError:true,mood:'happy',final:true},who),false);
  assert.deepEqual(reply,newReply());
}

const item=(state,kind='search')=>({state,kind});
const finished={state:'done',items:[item('done')]};
const update=(r,event)=>assert.equal(observeReply(r,{...nearby,...event},viewer),true);
for(const problem of [
  {steps:{state:'done',items:[item('failed'),item('waiting')]}},
  {steps:{state:'done',items:[item('unknown')]}},
  {steps:{state:'stopped',items:[item('running')]}},
  {isError:true}
]){
  const r=newReply();
  update(r,{...problem,mood:'happy',final:true});
  assert.equal(reaction(r),'concern');
  // A later work update may show its prop but can never erase this failure.
  update(r,{steps:{state:'working',items:[item('running','read')]}});
  assert.equal(reaction(r),'read');
  for(const mood of ['happy','cheeky','waving','annoyed','']){
    update(r,{steps:finished,mood,final:true});
    assert.equal(r.allOk,false);
    assert.equal(reaction(r),'concern');
  }
}
const other=newReply();
update(other,{steps:{state:'working',items:[item('running','other'),item('failed')]},mood:'happy'});
assert.equal(reaction(other),'concern');
const pending=newReply();
update(pending,{steps:{state:'working',items:[item('waiting'),item('running','write')]},mood:'happy'});
assert.equal(reaction(pending),'write');
update(pending,{steps:{state:'working',items:[item('waiting')]},final:true});
assert.equal(reaction(pending),'waiting');
update(pending,{mood:'annoyed'});
assert.equal(reaction(pending),'waiting');
update(pending,{steps:finished});
assert.equal(reaction(pending),'upset');
assert.equal(reaction(newReply()),'rest');

const pose=(kind,age,options={})=>performBrick({kind,age,...options});
const rest=pose('rest',0);
assert.equal(rest.face,'original');
assert.deepEqual(pose('up',1),rest);
assert.equal(pose('up',.3).dy,-2);
assert.equal(pose('waiting',.3).dy,-2);
assert.deepEqual(pose('waiting',3600),pose('waiting',.3));
assert.equal(textTrack(['Move launch to Thursday']).read(3600).kind,'waiting');
assert.equal(pose('concern',.4).face,'worried');
assert.equal(speechPose({speaking:true}),'talk');
assert.deepEqual(pose('talk',.1),pose('talk',90));
assert.notDeepEqual(pose('talk',.1),rest);
assert.equal(speechPose({speaking:false}),'rest');
assert.equal(speechPose({speaking:true,stoppedBySpeech:true}),'rest');

// Use output frames as the cache key. Age, hidden paints and repeated
// requests must not consume a draw. A blink takes exactly two changes.
const tile={};
let paints=0;
const draw=(age,blink=false,visible=true)=>drawChanged(tile,
  JSON.stringify(pose('rest',age,{blink})),visible,()=>paints++);
assert.equal(draw(0),true);
for(let i=1;i<=600;i++)assert.equal(draw(i/60),false);
assert.equal(draw(11,true,false),false);
assert.equal(draw(11,true),true);
assert.equal(draw(11.04,true),false);
assert.equal(draw(11.1),true);
assert.equal(draw(3600),false);
assert.equal(paints,3);

const track=textTrack(demoPrompts);
const expected=['up','concern','waiting','up','upset','hop','hop','confetti','hop','up'];
const moods=['','','','','worried','cheeky','happy','happy','happy','content'];
assert.equal(track.entries.length,10);
assert.equal(track.entries[1].answer.steps.at(-1).state,'failed');
assert.ok(track.entries[2].answer.card);
assert.equal(track.entries[2].answer.steps.at(-1).state,'waiting');
for(const [i,e] of track.entries.entries()){
  assert.equal(e.answer.mood,moods[i],demoPrompts[i]);
  assert.equal(e.answer.mood,personMood(demoPrompts[i]));
  assert.equal(e.kind,expected[i]);
  assert.equal(track.read(e.at+.4).face,moods[i]);
  assert.equal(track.read(e.at+.4).kind,e.kind);
  assert.equal(track.read(e.at+2.55).kind,i===2?'waiting':'rest');
}
const win=demoPrompts[7];
assert.equal(win,demoPrompts[8]);
const wins=textTrack([win,win,win,'Thanks',win]);
assert.equal(wins.entries.map(e=>e.kind).join(','),'confetti,hop,confetti,up,confetti');
const replay=wins.read(wins.entries[0].at+.4);
assert.equal(textTrack([win],replay.snapshot,replay.previous).entries[0].kind,'hop');

const props={search:'lens',read:'book',write:'pen'};
for(const [kind,name] of Object.entries(props)) {
  const segment=track.entries[0].segments.find(s=>s.kind===kind);
  assert.ok(segment);
  assert.equal(track.read(segment.start+.3).kind,kind);
  assert.equal(pose(kind,.3).prop.name,name);
}
for(const face of ['puzzled','worried','unimpressed','annoyed']){
  const p=pose('upset',.4,{face});
  assert.equal(p.face,face);
  assert.equal(p.h,0);
  assert.equal(p.fx.length,0);
}
assert.ok(pose('hop',.42,{face:'happy'}).h>9);
assert.deepEqual(pose('confetti',2.49,{face:'happy'}),rest);

let count=0;
for(const strip of [false,true]){
  const jumps=expected.map(()=>0), bursts=new Set();
  let airborne=false;
  for(let i=0;i<track.duration*60;i++){
    const {kind,age,face,index}=track.read(i/60);
    const p=pose(kind,age,{face,strip});
    assert.ok([p.x,p.h,p.dx,p.dy].every(Number.isInteger));
    if(p.prop){
      const {name,...geometry}=p.prop;
      assert.equal(name,props[kind]);
      assert.ok(Object.values(geometry).every(Number.isInteger));
    }
    assert.ok(p.h>=0 && p.h<12);
    assert.equal(p.sx,1);
    assert.equal(p.sy,1);
    assert.equal(p.r,0);
    assert.equal(!!p.prop,Object.hasOwn(props,kind));
    if(p.h>0 && !airborne)jumps[index]++;
    airborne=p.h>0;
    if(p.fx.length){
      assert.equal(strip,false);
      assert.equal(kind,'confetti');
      assert.ok(p.fx.every(bit=>Number.isInteger(bit.x)&&Number.isInteger(bit.y)));
      bursts.add(index);
    }
    count++;
  }
  assert.deepEqual(jumps,[0,0,0,0,0,1,1,1,1,0]);
  assert.deepEqual([...bursts],strip?[]:[7]);
}
console.log('Passed',count,'desktop and strip poses across 10 replies. Dialogue, privacy, failure, waiting, rest, voice and confetti checks passed. Renderer sources gzip',gzipSync(renderer,{level:9}).length,'bytes.');
