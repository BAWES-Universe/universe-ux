'use strict';
// These are snapshots of a single nearby reply. The fixture supplies the
// permissions and terminal step states. No text or card reaches the rule.
function forViewer(event, viewer) {
  return event.source === 'nearby' && (event.onlyFor == null ||
    (viewer != null && viewer === event.onlyFor));
}
function newReply() {
  return { failed:false, waiting:false, hadWork:false, allOk:false, work:'', mood:'', final:false };
}
function observeReply(reply, event, viewer) {
  if (!forViewer(event,viewer)) return false;
  const {steps, isError, mood, final} = event;
  reply.failed ||= !!isError || steps?.state === 'stopped';
  if (steps) {
    const list = steps.items;
    reply.failed ||= list.some(s => s.state === 'failed' || s.state === 'unknown');
    reply.hadWork ||= list.length > 0;
    reply.waiting = list.some(s => s.state === 'waiting');
    const current = list.findLast(s => s.state === 'running');
    reply.work = steps.state === 'working' && current ? current.kind : '';
    reply.allOk = steps.state === 'done' && list.length > 0 && list.every(s => s.state === 'done');
  }
  if (reply.failed) reply.allOk = false;
  if (mood !== undefined) reply.mood = mood;
  if (final !== undefined) reply.final = final;
  return true;
}
function reaction(reply, previousConfetti=false) {
  if (['search','read','write'].includes(reply.work)) return reply.work;
  if (reply.failed) return 'concern';
  if (reply.waiting) return 'waiting';
  if (reply.work) return 'rest';
  if (!reply.final) return 'rest';
  if (['puzzled','worried','unimpressed','annoyed'].includes(reply.mood)) return 'upset';
  if (reply.mood === 'happy' && reply.allOk) return previousConfetti ? 'hop' : 'confetti';
  if (!reply.hadWork && ['happy','cheeky','waving'].includes(reply.mood)) return 'hop';
  return 'up';
}
function speechPose({speaking, stoppedBySpeech}) {
  return speaking && !stoppedBySpeech ? 'talk' : 'rest';
}
// Cache the actual output, never the time that produced it.
function drawChanged(tile, key, visible, paint) {
  if (!visible || tile.frameKey === key) return false;
  paint();
  tile.frameKey = key;
  return true;
}

const demoPrompts = ['Find the launch brief.', 'Check the locked file.', 'Move launch to Thursday.',
  'Cancel', "I'm worried.", 'Just kidding 😏', 'We did it!', 'We did it! Find the launch brief.',
  'We did it! Find the launch brief.', 'Thanks 🙂'];
const demoLabels = ['Brief','Locked','Approval','Cancel','Worried','Teasing','Good news','First win','Repeat','Thanks'];
const workLabels = {search:'Searching', read:'Reading', write:'Writing'};
const starters = ['Find the launch brief','Tell me a joke','هلا بريك'];
const demoViewer = 'you';

// Record each reply once. Repaint, resize, cover and seek sample the same
// events without spending another celebration or committing a future edit.
function textTrack(prompts, initial, previous=false) {
  const conv=createConversation();
  if (initial) conv.restore(initial);
  const startState=conv.snapshot(), entries=[], history=[];
  let duration=0;
  for (const prompt of prompts) {
    const answer=conv.reply(prompt), signal=newReply(), start=duration;
    const segments=[], event={source:'nearby',onlyFor:demoViewer};
    const finished=[];
    for (const step of answer.steps) {
      if (step.kind !== 'other') {
        observeReply(signal,{...event,steps:{state:'working',items:[...finished,{...step,state:'running'}]}},demoViewer);
        segments.push({kind:reaction(signal),start:duration});
      }
      duration+=step.duration;
      finished.push(step);
    }
    if (!segments.length) {
      segments.push({kind:'rest',start});
      if (duration===start) duration+=.34;
    }
    observeReply(signal,{...event,steps:{state:'done',items:finished},mood:answer.mood,
      isError:answer.isError,final:true},demoViewer);
    const kind=reaction(signal,previous);
    const message={me:true,text:prompt};
    history.push(message);
    entries.push({start,segments,at:duration,kind,answer,after:conv.snapshot(),previous,history:history.slice()});
    previous=kind==='confetti';
    history.push({text:answer.text,card:answer.card});
    duration+=kind==='waiting'?3.65:2.58;
  }
  function read(t) {
    if (!entries.length) return {kind:'rest',age:0,id:'empty',messages:[],choices:starters,snapshot:startState,previous};
    const i=Math.max(0,entries.findLastIndex(e=>t>=e.start));
    const e=entries[i], age=t-e.at, pending=age<0;
    const seg=e.segments.findLast(s=>s.start<=t) || e.segments[0];
    const kind=pending?seg.kind:age>=2.5 && e.kind!=='waiting'?'rest':e.kind;
    const status=pending?workLabels[kind]||'':kind==='waiting'?'Awaiting approval':kind==='concern'?'Couldn’t finish':'';
    const face=!pending && age<2.5?e.answer.mood:'';
    const messages=e.history.slice();
    if (!pending) messages.push({text:e.answer.text,card:e.answer.card});
    else if (status) messages.push({status,kind});
    return {kind,face,status,age:pending?t-seg.start:age,id:[i,seg.start,kind,face,pending].join('/'),
      index:i,pending,messages,choices:pending?[]:e.answer.choices,
      snapshot:pending?(entries[i-1]?.after || startState):e.after,
      previous:pending?e.previous:e.kind==='confetti'};
  }
  return {duration,entries,read};
}
