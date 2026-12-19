// Run with Node from this folder. Uses the shipped animation and dialogue code.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const renderer = ['brick-eyes.js','motion.js','performance.js'].map(read).join('\n');
const {performBrick,createConversation,colours,expressions} = runInNewContext(
  renderer+'\n'+read('dialogue.js')+'\n;({performBrick,createConversation,colours,expressions})'
);
const chat=createConversation();
const doc=chat.reply('Find the launch brief.');
assert.equal(doc.steps.map(x=>x.kind).join(','),'search,read,write');
assert.equal(doc.mood,'happy');
assert.match(doc.card.body,/Tuesday/);
assert.equal(chat.reply('What about the budget?').mood,'puzzled');
assert.match(chat.reply('Ad budget').text,/300/);
assert.equal(chat.reply('Check the locked file').mood,'worried');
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
assert.equal(chat.reply('هلا بريك').mood,'waving');
assert.match(chat.reply('شنو الميزانية؟').text,/ميزانية/);
assert.notEqual(chat.reply('Tell me a joke').text,chat.reply('Another one').text);
assert.equal(Object.keys(colours).length,12);
assert.equal(Object.keys(expressions).length,8);
const sample=(kind,age,face='',more={})=>performBrick({kind,age,time:age,face,...more});
let count=0;
for (const kind of ['search','read','write','rest','talk','text','cut','wait','retry']) {
  for(const face of kind==='text'?Object.keys(expressions):['']){
    for(let i=0;i<150;i++){
      const p=sample(kind,i/60,face);
      assert.ok([p.x,p.r,p.h,p.sy,p.sx].every(Number.isFinite));
      assert.ok(p.h>=0 && p.h<12 && p.sy>.8 && p.sx<1.2);
      count++;
    }
  }
}
assert.equal(sample('search',.3).prop.name,'lens');
assert.equal(sample('read',.3).prop.name,'book');
assert.equal(sample('write',.3).prop.name,'pen');
assert.ok(sample('text',.42,'happy').h>9);
assert.ok(sample('talk',.8,'content',{peakAge:.20,speaking:true}).h>3);
assert.equal(sample('talk',1.9,'content',{peakAge:.20,speaking:false}).h,0);
assert.equal(sample('cut',.15,'',{peakAge:.15}).h,0);
assert.equal(sample('cut',.15).prop,null);
assert.equal(sample('text',2.49,'happy').fx.length,0);
console.log('Passed',count,'pose samples and dialogue checks. Renderer sources gzip',gzipSync(renderer,{level:9}).length,'bytes.');
